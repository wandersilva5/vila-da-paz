import { randomBytes, randomInt } from 'node:crypto';
import {
  AVATAR_IDS,
  AvatarId,
  CODE_ALPHABET,
  CODE_LENGTH,
  LOBBY_DISCONNECT_GRACE_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PACE_PRESETS,
  Pace,
  ROOM_TTL_MS,
} from '../config.js';
import {
  defaultRoomConfig,
  Player,
  Room,
  RoomConfig,
} from '../rooms/room.js';
import { pickBotAvatar, pickBotName } from '../bots/botNames.js';

export class RoomError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export class RoomManager {
  private readonly rooms = new Map<string, Room>();
  private readonly tokenIndex = new Map<string, { code: string; playerId: string }>();
  private cleanupInterval?: NodeJS.Timeout;

  constructor(private readonly onRoomChanged?: (room: Room) => void) {}

  startCleanupLoop(): void {
    if (this.cleanupInterval) return;
    this.cleanupInterval = setInterval(() => this.pruneExpiredRooms(), 60_000);
    this.cleanupInterval.unref();
  }

  stopCleanupLoop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = undefined;
    }
  }

  private generateCode(): string {
    for (let attempt = 0; attempt < 50; attempt++) {
      let code = '';
      for (let i = 0; i < CODE_LENGTH; i++) {
        code += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    throw new RoomError('CODE_GEN_FAILED', 'Não foi possível gerar o código da sala.');
  }

  private generateToken(): string {
    return randomBytes(16).toString('hex');
  }

  private generatePlayerId(): string {
    return randomBytes(8).toString('hex');
  }

  sanitizeName(raw: string): string {
    // Strip control chars and collapse whitespace
    const cleaned = raw
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim()
      .replace(/\s+/g, ' ');
    if (cleaned.length < 2 || cleaned.length > 20) {
      throw new RoomError('INVALID_NAME', 'O nome deve ter entre 2 e 20 caracteres.');
    }
    return cleaned;
  }

  validateAvatar(raw: string): AvatarId {
    if ((AVATAR_IDS as readonly string[]).includes(raw)) {
      return raw as AvatarId;
    }
    throw new RoomError('INVALID_AVATAR', 'Avatar inválido.');
  }

  private uniqueName(room: Room, desired: string, excludePlayerId?: string): string {
    const used = new Set(
      room.players
        .filter((p) => p.id !== excludePlayerId)
        .map((p) => p.name.toLowerCase())
    );
    if (!used.has(desired.toLowerCase())) return desired;
    let suffix = 2;
    while (true) {
      const tag = ` ${suffix}`;
      const base = desired.slice(0, 20 - tag.length);
      const candidate = `${base}${tag}`;
      if (!used.has(candidate.toLowerCase())) return candidate;
      suffix++;
    }
  }

  createRoom(
    rawName: string,
    rawAvatar: string,
    socketId?: string
  ): { room: Room; player: Player } {
    const name = this.sanitizeName(rawName);
    const avatar = this.validateAvatar(rawAvatar);
    const code = this.generateCode();
    const now = Date.now();
    const player: Player = {
      id: this.generatePlayerId(),
      token: this.generateToken(),
      name,
      avatar,
      isBot: false,
      connected: true,
      alive: true,
      socketId,
      roleAcked: false,
    };

    const room: Room = {
      code,
      hostId: player.id,
      createdAt: now,
      lastActivity: now,
      config: defaultRoomConfig(),
      phase: 'LOBBY',
      round: 0,
      players: [player],
      timers: new Set(),
      botTimers: new Set(),
      disconnectTimers: new Map(),
      botMemories: new Map(),
    };

    this.rooms.set(code, room);
    this.tokenIndex.set(player.token, { code, playerId: player.id });
    return { room, player };
  }

  joinRoom(
    rawCode: string,
    rawName: string,
    rawAvatar: string,
    socketId?: string,
    reconnectToken?: string
  ): { room: Room; player: Player; reconnected: boolean } {
    const code = rawCode.trim().toUpperCase();
    const room = this.rooms.get(code);
    if (!room) {
      throw new RoomError('ROOM_NOT_FOUND', 'Sala não encontrada.');
    }
    room.lastActivity = Date.now();

    // Check reconnect token first
    if (reconnectToken) {
      const entry = this.tokenIndex.get(reconnectToken);
      if (entry && entry.code === code) {
        const existing = room.players.find((p) => p.id === entry.playerId && !p.isBot);
        if (existing) {
          const timer = room.disconnectTimers.get(existing.id);
          if (timer) {
            clearTimeout(timer);
            room.disconnectTimers.delete(existing.id);
          }
          existing.connected = true;
          existing.socketId = socketId;
          return { room, player: existing, reconnected: true };
        }
      }
    }

    if (room.phase !== 'LOBBY') {
      throw new RoomError('GAME_IN_PROGRESS', 'A partida já começou.');
    }

    if (room.players.length >= MAX_PLAYERS) {
      throw new RoomError('ROOM_FULL', 'A sala está cheia (máximo 12 jogadores).');
    }

    const baseName = this.sanitizeName(rawName);
    const avatar = this.validateAvatar(rawAvatar);
    const name = this.uniqueName(room, baseName);

    const player: Player = {
      id: this.generatePlayerId(),
      token: this.generateToken(),
      name,
      avatar,
      isBot: false,
      connected: true,
      alive: true,
      socketId,
      roleAcked: false,
    };

    room.players.push(player);
    this.tokenIndex.set(player.token, { code, playerId: player.id });
    return { room, player, reconnected: false };
  }

  reconnectByToken(
    token: string,
    socketId?: string
  ): { room: Room; player: Player } | null {
    const entry = this.tokenIndex.get(token);
    if (!entry) return null;
    const room = this.rooms.get(entry.code);
    if (!room) {
      this.tokenIndex.delete(token);
      return null;
    }
    const player = room.players.find((p) => p.id === entry.playerId && !p.isBot);
    if (!player) return null;

    const timer = room.disconnectTimers.get(player.id);
    if (timer) {
      clearTimeout(timer);
      room.disconnectTimers.delete(player.id);
    }

    player.connected = true;
    player.socketId = socketId;
    room.lastActivity = Date.now();
    return { room, player };
  }

  getRoom(code: string): Room | undefined {
    return this.rooms.get(code.trim().toUpperCase());
  }

  getRoomBySocket(socketId: string): { room: Room; player: Player } | null {
    for (const room of this.rooms.values()) {
      const player = room.players.find((p) => p.socketId === socketId);
      if (player) return { room, player };
    }
    return null;
  }

  updateConfig(
    room: Room,
    actorId: string,
    patch: Partial<RoomConfig>
  ): RoomConfig {
    if (room.hostId !== actorId) {
      throw new RoomError('NOT_HOST', 'Apenas o admin pode alterar as configurações.');
    }
    if (room.phase !== 'LOBBY') {
      throw new RoomError('INVALID_PHASE', 'Configurações só podem mudar no lobby.');
    }

    if (patch.pace && PACE_PRESETS[patch.pace as Pace]) {
      const preset = PACE_PRESETS[patch.pace as Pace];
      room.config.pace = patch.pace as Pace;
      room.config.nightSeconds = preset.nightSeconds;
      room.config.discussionSeconds = preset.discussionSeconds;
      room.config.voteSeconds = preset.voteSeconds;
    }
    if (typeof patch.nightSeconds === 'number') {
      room.config.nightSeconds = Math.max(10, Math.min(120, Math.round(patch.nightSeconds)));
    }
    if (typeof patch.discussionSeconds === 'number') {
      room.config.discussionSeconds = Math.max(
        20,
        Math.min(600, Math.round(patch.discussionSeconds))
      );
    }
    if (typeof patch.voteSeconds === 'number') {
      room.config.voteSeconds = Math.max(15, Math.min(180, Math.round(patch.voteSeconds)));
    }
    if (typeof patch.maxNights === 'number') {
      const n = Math.round(patch.maxNights);
      room.config.maxNights = n === 0 ? 0 : Math.max(4, Math.min(10, n));
    }
    if (typeof patch.fillWithBots === 'boolean') {
      room.config.fillWithBots = patch.fillWithBots;
    }

    room.lastActivity = Date.now();
    return { ...room.config };
  }

  fillBots(room: Room): void {
    // Remove any stale bots first
    room.players = room.players.filter((p) => !p.isBot);
    const humans = room.players.length;
    if (!room.config.fillWithBots) {
      if (humans < MIN_PLAYERS) {
        throw new RoomError(
          'NOT_ENOUGH_PLAYERS',
          `São necessários pelo menos ${MIN_PLAYERS} jogadores humanos quando bots estão desligados.`
        );
      }
      return;
    }
    if (humans < 1) {
      throw new RoomError('NOT_ENOUGH_PLAYERS', 'É necessário pelo menos 1 jogador.');
    }

    const missing = Math.max(0, MIN_PLAYERS - humans);
    for (let i = 0; i < missing && room.players.length < MAX_PLAYERS; i++) {
      const bot: Player = {
        id: `bot_${this.generatePlayerId()}`,
        token: '',
        name: pickBotName(room.players),
        avatar: pickBotAvatar(room.players),
        isBot: true,
        connected: true,
        alive: true,
        roleAcked: true,
      };
      room.players.push(bot);
    }
  }

  removePlayer(room: Room, playerId: string): boolean {
    const idx = room.players.findIndex((p) => p.id === playerId);
    if (idx === -1) return false;
    const [removed] = room.players.splice(idx, 1);
    const timer = room.disconnectTimers.get(playerId);
    if (timer) {
      clearTimeout(timer);
      room.disconnectTimers.delete(playerId);
    }
    if (removed.token) {
      this.tokenIndex.delete(removed.token);
    }

    // Transfer host if needed
    if (room.hostId === playerId) {
      const nextHost = room.players.find((p) => !p.isBot && p.connected) ??
        room.players.find((p) => !p.isBot);
      if (nextHost) {
        room.hostId = nextHost.id;
      }
    }

    // If no human players remain, destroy room
    const humansLeft = room.players.some((p) => !p.isBot);
    if (!humansLeft) {
      this.destroyRoom(room.code);
      return true;
    }
    return false;
  }

  handleDisconnect(socketId: string): { room: Room; player: Player } | null {
    const found = this.getRoomBySocket(socketId);
    if (!found) return null;
    const { room, player } = found;
    player.connected = false;
    player.socketId = undefined;

    if (room.phase === 'LOBBY') {
      // Transfer host immediately if host disconnected in lobby and another connected human exists
      if (room.hostId === player.id) {
        const nextHost = room.players.find((p) => !p.isBot && p.connected && p.id !== player.id);
        if (nextHost) {
          room.hostId = nextHost.id;
        }
      }
      const timer = setTimeout(() => {
        room.disconnectTimers.delete(player.id);
        if (!player.connected && room.phase === 'LOBBY') {
          const destroyed = this.removePlayer(room, player.id);
          if (!destroyed) {
            this.onRoomChanged?.(room);
          }
        }
      }, LOBBY_DISCONNECT_GRACE_MS);
      timer.unref();
      room.disconnectTimers.set(player.id, timer);
    }
    return { room, player };
  }

  destroyRoom(code: string): void {
    const room = this.rooms.get(code);
    if (!room) return;
    for (const t of room.timers) clearTimeout(t);
    for (const t of room.botTimers) clearTimeout(t);
    for (const t of room.disconnectTimers.values()) clearTimeout(t);
    room.timers.clear();
    room.botTimers.clear();
    room.disconnectTimers.clear();
    for (const p of room.players) {
      if (p.token) this.tokenIndex.delete(p.token);
    }
    this.rooms.delete(code);
  }

  pruneExpiredRooms(now = Date.now()): number {
    let pruned = 0;
    for (const [code, room] of this.rooms.entries()) {
      if (now - room.lastActivity > ROOM_TTL_MS) {
        this.destroyRoom(code);
        pruned++;
      }
    }
    return pruned;
  }

  getRoomCount(): number {
    return this.rooms.size;
  }
}
