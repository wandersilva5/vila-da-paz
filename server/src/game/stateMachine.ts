import type { Server } from 'socket.io';
import {
  MAX_OPINION_LINE_LENGTH,
  MAX_OPINIONS_PER_DAY,
  PROLOGUE_SLIDE_COUNT,
} from '../config.js';
import {
  GameState,
  Opinion,
  Player,
  Room,
  publicRoom,
} from '../rooms/room.js';
import { RoomError, RoomManager } from '../rooms/roomManager.js';
import { isMessageAllowed } from '../moderation.js';
import { assignRoles, getRoleCard, getRoleTitle, IntRng, RoleId } from './roles.js';
import { buildNarration, NarrationPayload } from './narration.js';
import {
  VictoryReason,
  Winner,
  checkPostVoteWinner,
  resolveAccusation,
  resolveNight,
  resolveVote,
} from './resolver.js';
import { BotActionSink, BotScheduler } from '../bots/botScheduler.js';

export interface StateMachineOptions {
  timingScale?: number; // < 1 for fast tests
  roleRng?: IntRng;
  botSeed?: number;
}

export class GameStateMachine implements BotActionSink {
  private readonly botScheduler: BotScheduler;
  private readonly timingScale: number;
  private readonly roleRng?: IntRng;

  constructor(
    private readonly io: Server,
    private readonly roomManager: RoomManager,
    options: StateMachineOptions = {}
  ) {
    this.timingScale = options.timingScale ?? 1;
    this.roleRng = options.roleRng;
    this.botScheduler = new BotScheduler(this, this.timingScale, options.botSeed);
  }

  private clearTimers(room: Room): void {
    for (const t of room.timers) {
      clearTimeout(t);
    }
    room.timers.clear();
    this.botScheduler.clearBotTimers(room);
  }

  private schedulePhaseTimeout(
    room: Room,
    seconds: number,
    callback: () => void
  ): number {
    const durationMs = Math.max(15, Math.round(seconds * 1000 * this.timingScale));
    const endsAt = Date.now() + durationMs;
    if (room.game) {
      room.game.phaseEndsAt = endsAt;
    }
    const timer = setTimeout(() => {
      room.timers.delete(timer);
      callback();
    }, durationMs);
    timer.unref();
    room.timers.add(timer);
    return endsAt;
  }

  emitRoomState(room: Room): void {
    this.io.to(room.code).emit('room:state', publicRoom(room));
  }

  private emitPhaseAndNarration(
    room: Room,
    artKey: string,
    narration?: NarrationPayload
  ): void {
    if (narration) {
      room.lastNarration = narration;
    }
    this.io.to(room.code).emit('game:phase', {
      phase: room.phase,
      round: room.round,
      endsAt: room.game?.phaseEndsAt ?? 0,
      artKey,
      narrationId: narration?.id,
      prologueSlide: room.game?.prologueSlide ?? 1,
    });
    if (narration) {
      this.io.to(room.code).emit('game:narration', narration);
    }
    this.emitRoomState(room);
  }

  sendPrivateReconnectState(room: Room, player: Player): void {
    if (!player.socketId) return;
    if (player.role && room.phase !== 'LOBBY') {
      this.io.to(player.socketId).emit('game:role', getRoleCard(player.role));
    }
    if (room.game) {
      if (
        player.id === room.game.detectiveId &&
        player.alive &&
        room.game.investigationResult &&
        (room.phase === 'DAWN' || room.phase === 'DISCUSSION')
      ) {
        const inv = room.game.investigationResult;
        this.io.to(player.socketId).emit('game:private', {
          kind: 'investigation',
          targetId: inv.targetId,
          result: inv.result,
          narration: inv.narration,
        });
      }
      if (room.phase === 'GAME_OVER' && room.game.gameOver) {
        this.io.to(player.socketId).emit('game:over', room.game.gameOver);
      }
    }
  }

  startGame(room: Room, actorId: string): void {
    if (room.hostId !== actorId) {
      throw new RoomError('NOT_HOST', 'Apenas o admin pode iniciar a partida.');
    }
    if (room.phase !== 'LOBBY') {
      throw new RoomError('INVALID_PHASE', 'A partida já começou.');
    }

    this.clearTimers(room);
    this.roomManager.fillBots(room);

    const assignment = assignRoles(room.players, this.roleRng);
    let assassinId = '';
    let detectiveId = '';
    for (const p of room.players) {
      const role = assignment.get(p.id)!;
      p.role = role;
      p.alive = true;
      p.roleAcked = p.isBot;
      if (role === 'assassino') assassinId = p.id;
      if (role === 'detetive') detectiveId = p.id;
    }

    room.round = 0;
    room.lastNarration = undefined;
    room.game = {
      assassinId,
      detectiveId,
      detectiveUsedAccuse: false,
      detectiveRevealed: false,
      prologueSlide: 1,
      night: {},
      votes: {},
      opinions: [],
      claims: [],
      phaseEndsAt: 0,
      history: [],
    };
    this.botScheduler.initMemories(room);
    room.lastActivity = Date.now();

    // Send secret role card ONLY to each human player's socket
    for (const p of room.players) {
      if (!p.isBot && p.socketId && p.role) {
        this.io.to(p.socketId).emit('game:role', getRoleCard(p.role));
      }
    }

    this.enterRoleReveal(room);
  }

  private enterRoleReveal(room: Room): void {
    this.clearTimers(room);
    room.phase = 'ROLE_REVEAL';
    room.game!.phaseEndsAt = 0;
    this.emitPhaseAndNarration(room, 'logo');
  }

  private allHumansReady(room: Room): boolean {
    return room.players.every(
      (p) => p.isBot || p.roleAcked || !p.connected
    );
  }

  ackRole(room: Room, playerId: string): void {
    if (room.phase !== 'ROLE_REVEAL') {
      throw new RoomError('INVALID_PHASE', 'Não está na revelação de papel.');
    }
    const player = room.players.find((p) => p.id === playerId);
    if (!player) return;
    player.roleAcked = true;
    room.lastActivity = Date.now();

    if (this.allHumansReady(room)) {
      this.enterPrologue(room, 1);
    } else {
      this.emitRoomState(room);
    }
  }

  onPlayerRemoved(room: Room): void {
    if (room.phase === 'ROLE_REVEAL' && this.allHumansReady(room)) {
      this.enterPrologue(room, 1);
    }
  }

  onPresenceChanged(room: Room): void {
    if (room.phase === 'ROLE_REVEAL' && this.allHumansReady(room)) {
      this.enterPrologue(room, 1);
    }
  }

  private enterPrologue(room: Room, slide: number): void {
    this.clearTimers(room);
    room.phase = 'PROLOGUE';
    room.game!.prologueSlide = slide;
    room.game!.phaseEndsAt = 0;
    const narrationId = `prologo_${slide}` as
      | 'prologo_1'
      | 'prologo_2'
      | 'prologo_3'
      | 'prologo_4';
    const narration = buildNarration(narrationId);
    this.emitPhaseAndNarration(room, narration.artKey, narration);
  }

  advanceByHost(
    room: Room,
    actorId: string,
    direction: 'next' | 'back' = 'next'
  ): void {
    if (room.hostId !== actorId) {
      throw new RoomError('NOT_HOST', 'Apenas o admin pode avançar a narração.');
    }
    room.lastActivity = Date.now();
    if (room.phase === 'PROLOGUE' && room.game) {
      if (direction === 'back') {
        if (room.game.prologueSlide <= 1) {
          throw new RoomError('INVALID_PHASE', 'Não há capítulo anterior.');
        }
        this.enterPrologue(room, room.game.prologueSlide - 1);
        return;
      }
      if (room.game.prologueSlide < PROLOGUE_SLIDE_COUNT) {
        this.enterPrologue(room, room.game.prologueSlide + 1);
      } else {
        room.round = 1;
        this.enterNight(room);
      }
      return;
    }
    if (direction !== 'next') {
      throw new RoomError('INVALID_PHASE', 'Não há como voltar nesta fase.');
    }
    if (room.phase === 'DAWN') {
      this.finishDawn(room);
      return;
    }
    if (room.phase === 'RESOLVE') {
      this.finishResolve(room);
      return;
    }
    throw new RoomError('INVALID_PHASE', 'Nada para avançar nesta fase.');
  }

  private enterNight(room: Room): void {
    this.clearTimers(room);
    room.phase = 'NIGHT';
    const game = room.game!;
    game.night = {};
    game.investigationResult = undefined;
    game.lastDawnVictimId = undefined;

    const narration = buildNarration(room.round === 1 ? 'noite_1' : 'noite_comum');
    this.schedulePhaseTimeout(room, room.config.nightSeconds, () => {
      if (room.phase === 'NIGHT') {
        this.enterDawn(room);
      }
    });
    this.emitPhaseAndNarration(room, narration.artKey, narration);
    this.botScheduler.scheduleNight(room);
  }

  submitNightAction(room: Room, playerId: string, targetId: string): void {
    if (room.phase !== 'NIGHT' || !room.game) {
      throw new RoomError('INVALID_PHASE', 'Ações noturnas só ocorrem à noite.');
    }
    const actor = room.players.find((p) => p.id === playerId);
    const target = room.players.find((p) => p.id === targetId);
    if (!actor || !actor.alive) {
      throw new RoomError('NOT_ALIVE', 'Jogador não está vivo.');
    }
    if (!target || !target.alive || target.id === actor.id) {
      throw new RoomError('INVALID_TARGET', 'Alvo inválido.');
    }

    const game = room.game;
    if (actor.role === 'detetive') {
      game.night.investigateTarget = target.id;
    } else if (actor.role === 'assassino') {
      if (room.round < 2) {
        throw new RoomError(
          'FIRST_NIGHT_NO_KILL',
          'Na primeira noite ninguém morre.'
        );
      }
      game.night.killTarget = target.id;
    } else {
      throw new RoomError('FORBIDDEN_ROLE', 'Aldeões não agem à noite.');
    }

    room.lastActivity = Date.now();

    const detectiveDone =
      !this.isAlive(room, game.detectiveId) ||
      Boolean(game.night.investigateTarget);
    const assassinDone =
      room.round < 2 || Boolean(game.night.killTarget);

    if (detectiveDone && assassinDone) {
      this.enterDawn(room);
    }
  }

  private isAlive(room: Room, playerId: string): boolean {
    return room.players.some((p) => p.id === playerId && p.alive);
  }

  private pendingDawnGameOver = new WeakMap<
    Room,
    { winner: Winner; reason: VictoryReason }
  >();

  private enterDawn(room: Room): void {
    this.clearTimers(room);
    room.phase = 'DAWN';
    const game = room.game!;
    const resolution = resolveNight(game, room.players, room.round);

    if (resolution.victimId) {
      const victim = room.players.find((p) => p.id === resolution.victimId);
      if (victim) {
        victim.alive = false;
      }
      game.lastDawnVictimId = resolution.victimId;
    }

    let dawnNarration: NarrationPayload;
    if (resolution.detectiveDied) {
      const det = room.players.find((p) => p.id === game.detectiveId);
      dawnNarration = buildNarration('amanhecer_detetive', {
        name: det?.name ?? 'Detetive',
      });
      this.pendingDawnGameOver.set(room, resolution.winner!);
    } else if (resolution.victimId) {
      const victim = room.players.find((p) => p.id === resolution.victimId)!;
      dawnNarration = buildNarration('amanhecer_vitima', {
        name: victim.name,
        roleTitle: getRoleTitle(victim.role!),
      });
      this.pendingDawnGameOver.delete(room);
    } else {
      dawnNarration = buildNarration('amanhecer_vazio');
      this.pendingDawnGameOver.delete(room);
    }

    // Store & deliver private investigation result ONLY if detective survived
    if (!resolution.detectiveDied && resolution.investigation) {
      const target = room.players.find(
        (p) => p.id === resolution.investigation!.targetId
      );
      const invNarration = buildNarration(
        resolution.investigation.result === 'assassin'
          ? 'investigacao_assassino'
          : 'investigacao_inocente',
        { name: target?.name ?? '' }
      );
      game.investigationResult = {
        targetId: resolution.investigation.targetId,
        result: resolution.investigation.result,
        narration: invNarration,
      };
      this.botScheduler.recordDetectiveResult(
        room,
        resolution.investigation.targetId,
        resolution.investigation.result
      );

      const det = room.players.find((p) => p.id === game.detectiveId);
      if (det && !det.isBot && det.socketId) {
        this.io.to(det.socketId).emit('game:private', {
          kind: 'investigation',
          targetId: game.investigationResult.targetId,
          result: game.investigationResult.result,
          narration: invNarration,
        });
      }
    }

    room.game!.phaseEndsAt = 0;
    this.emitPhaseAndNarration(room, dawnNarration.artKey, dawnNarration);
  }

  private finishDawn(room: Room): void {
    const pendingWinner = this.pendingDawnGameOver.get(room);
    if (pendingWinner) {
      this.pendingDawnGameOver.delete(room);
      this.enterGameOver(room, pendingWinner.winner, pendingWinner.reason);
      return;
    }
    this.enterDiscussion(room);
  }

  private enterDiscussion(room: Room): void {
    this.clearTimers(room);
    room.phase = 'DISCUSSION';
    const narration = buildNarration('discussao');
    this.schedulePhaseTimeout(room, room.config.discussionSeconds, () => {
      if (room.phase === 'DISCUSSION') {
        this.enterVote(room);
      }
    });
    this.emitPhaseAndNarration(room, narration.artKey, narration);
    this.botScheduler.scheduleDiscussion(room);
  }

  submitOpinion(
    room: Room,
    playerId: string,
    targetId: string,
    type: 'distrust' | 'trust',
    line?: string
  ): void {
    if (room.phase !== 'DISCUSSION' || !room.game) {
      throw new RoomError('INVALID_PHASE', 'Opiniões só durante a discussão.');
    }
    const actor = room.players.find((p) => p.id === playerId);
    const target = room.players.find((p) => p.id === targetId);
    if (!actor || !actor.alive) {
      throw new RoomError('NOT_ALIVE', 'Apenas jogadores vivos podem opinar.');
    }
    if (!target || !target.alive || target.id === actor.id) {
      throw new RoomError('INVALID_TARGET', 'Alvo inválido.');
    }

    const todayCount = room.game.opinions.filter(
      (o) => o.fromId === actor.id && o.day === room.round
    ).length;
    if (todayCount >= MAX_OPINIONS_PER_DAY) {
      throw new RoomError(
        'OPINION_LIMIT',
        `Máximo de ${MAX_OPINIONS_PER_DAY} opiniões por dia.`
      );
    }

    const cleanLine =
      line
        ?.replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, MAX_OPINION_LINE_LENGTH) || undefined;
    if (cleanLine && !isMessageAllowed(cleanLine)) {
      throw new RoomError(
        'MESSAGE_BLOCKED',
        'Mensagem não permitida. Revise o texto e tente novamente.'
      );
    }
    const opinion: Opinion = {
      id: `${room.round}_${actor.id}_${room.game.opinions.length + 1}`,
      fromId: actor.id,
      targetId: target.id,
      type,
      day: room.round,
      line: cleanLine,
    };
    room.game.opinions.push(opinion);
    room.lastActivity = Date.now();

    this.io.to(room.code).emit('game:opinion', {
      fromId: opinion.fromId,
      targetId: opinion.targetId,
      type: opinion.type,
      line: opinion.line,
    });
    this.emitRoomState(room);
  }

  reportOpinion(room: Room, playerId: string, opinionId: string): void {
    if (room.phase !== 'DISCUSSION' && room.phase !== 'VOTE') {
      throw new RoomError(
        'INVALID_PHASE',
        'Denúncias só podem ser feitas durante a discussão ou votação.'
      );
    }
    if (!room.game) {
      throw new RoomError('INVALID_PHASE', 'Partida não iniciada.');
    }
    const actor = room.players.find((p) => p.id === playerId);
    if (!actor) {
      throw new RoomError('PLAYER_NOT_FOUND', 'Jogador não encontrado.');
    }
    const index = room.game.opinions.findIndex((o) => o.id === opinionId);
    if (index === -1) {
      throw new RoomError('NOT_FOUND', 'Mensagem não encontrada.');
    }
    room.game.opinions.splice(index, 1);
    room.lastActivity = Date.now();
    this.emitRoomState(room);
  }

  submitClaimDetective(room: Room, playerId: string, line?: string): void {
    if (room.phase !== 'DISCUSSION' || !room.game) {
      throw new RoomError('INVALID_PHASE', 'Declaração só durante a discussão.');
    }
    const actor = room.players.find((p) => p.id === playerId);
    if (!actor || !actor.alive) {
      throw new RoomError('NOT_ALIVE', 'Apenas vivos podem se declarar.');
    }
    if (room.game.claims.some((c) => c.playerId === actor.id)) {
      throw new RoomError(
        'ALREADY_CLAIMED',
        'Você já se declarou Detetive nesta partida.'
      );
    }

    room.game.claims.push({ playerId: actor.id, day: room.round, line });
    room.lastActivity = Date.now();
    this.io.to(room.code).emit('game:claim', { playerId: actor.id, line });
    this.emitRoomState(room);
  }

  submitAccusation(room: Room, playerId: string, targetId: string): void {
    if (room.phase !== 'DISCUSSION' || !room.game) {
      throw new RoomError('INVALID_PHASE', 'Apontamento só durante a discussão.');
    }
    const game = room.game;
    let result;
    try {
      result = resolveAccusation(game, playerId, targetId, room.players);
    } catch (err) {
      throw new RoomError('FORBIDDEN_ACCUSE', (err as Error).message);
    }

    game.detectiveUsedAccuse = true;
    room.lastActivity = Date.now();
    this.clearTimers(room);

    if (result.correct) {
      this.io.to(room.code).emit('game:accusation:result', {
        byId: playerId,
        targetId,
        correct: true,
      });
      const target = room.players.find((p) => p.id === targetId);
      const narration = buildNarration('acusacao_certa', {
        name: target?.name ?? '',
      });
      room.lastNarration = narration;
      this.io.to(room.code).emit('game:narration', narration);
      this.enterGameOver(room, 'detetive', 'fim_detetive');
      return;
    }

    game.detectiveRevealed = true;
    this.io.to(room.code).emit('game:accusation:result', {
      byId: playerId,
      targetId,
      correct: false,
      revealedId: playerId,
    });
    const target = room.players.find((p) => p.id === targetId);
    const narration = buildNarration('acusacao_errada', {
      name: target?.name ?? '',
    });
    room.lastNarration = narration;
    this.io.to(room.code).emit('game:narration', narration);
    this.emitRoomState(room);

    // Brief beat for the accusation reveal narration, then proceed to VOTE
    const beatMs = Math.max(20, Math.round(3500 * this.timingScale));
    const timer = setTimeout(() => {
      room.timers.delete(timer);
      if (room.phase === 'DISCUSSION') {
        this.enterVote(room);
      }
    }, beatMs);
    timer.unref();
    room.timers.add(timer);
  }

  endDiscussion(room: Room, actorId: string): void {
    if (room.hostId !== actorId) {
      throw new RoomError('NOT_HOST', 'Apenas o admin pode encerrar a discussão.');
    }
    if (room.phase !== 'DISCUSSION') {
      throw new RoomError('INVALID_PHASE', 'Não está em discussão.');
    }
    this.enterVote(room);
  }

  private enterVote(room: Room): void {
    this.clearTimers(room);
    room.phase = 'VOTE';
    room.game!.votes = {};
    const narration = buildNarration('votacao');
    this.schedulePhaseTimeout(room, room.config.voteSeconds, () => {
      if (room.phase === 'VOTE') {
        this.enterResolve(room);
      }
    });
    this.emitPhaseAndNarration(room, narration.artKey, narration);
    this.botScheduler.scheduleVote(room);
  }

  submitVote(room: Room, playerId: string, targetId: string | null): void {
    if (room.phase !== 'VOTE' || !room.game) {
      throw new RoomError('INVALID_PHASE', 'Votação não está aberta.');
    }
    const voter = room.players.find((p) => p.id === playerId);
    if (!voter || !voter.alive) {
      throw new RoomError('NOT_ALIVE', 'Apenas jogadores vivos votam.');
    }
    if (targetId !== null) {
      const target = room.players.find((p) => p.id === targetId);
      if (!target || !target.alive || target.id === voter.id) {
        throw new RoomError('INVALID_TARGET', 'Alvo inválido para voto.');
      }
    }

    room.game.votes[voter.id] = targetId;
    room.lastActivity = Date.now();
    this.io.to(room.code).emit('game:vote:cast', { voterId: voter.id });
    this.emitRoomState(room);

    const aliveCount = room.players.filter((p) => p.alive).length;
    const castCount = Object.keys(room.game.votes).length;
    if (castCount >= aliveCount) {
      this.enterResolve(room);
    }
  }

  private enterResolve(room: Room): void {
    this.clearTimers(room);
    room.phase = 'RESOLVE';
    const game = room.game!;
    const voteRes = resolveVote(room.players, game.votes);

    if (voteRes.eliminatedId) {
      const condemned = room.players.find((p) => p.id === voteRes.eliminatedId);
      if (condemned) condemned.alive = false;
    }

    game.history.push({
      round: room.round,
      victimId: game.lastDawnVictimId,
      investigatedId: game.investigationResult?.targetId,
      investigationResult: game.investigationResult?.result,
      votes: { ...game.votes },
      eliminatedId: voteRes.eliminatedId,
      tie: voteRes.tie,
    });

    let narration: NarrationPayload;
    if (voteRes.tie || !voteRes.eliminatedId) {
      narration = buildNarration('voto_empate');
    } else if (voteRes.eliminatedId === game.assassinId) {
      const p = room.players.find((pl) => pl.id === voteRes.eliminatedId)!;
      narration = buildNarration('voto_assassino', { name: p.name });
    } else if (voteRes.eliminatedId === game.detectiveId) {
      const p = room.players.find((pl) => pl.id === voteRes.eliminatedId)!;
      narration = buildNarration('voto_detetive', { name: p.name });
    } else {
      const p = room.players.find((pl) => pl.id === voteRes.eliminatedId)!;
      narration = buildNarration('voto_aldeao', {
        name: p.name,
        roleTitle: getRoleTitle(p.role!),
      });
    }

    this.io.to(room.code).emit('game:vote:result', {
      counts: voteRes.counts,
      abstained: voteRes.abstained,
      eliminatedId: voteRes.eliminatedId ?? null,
      tie: voteRes.tie,
      narrationId: narration.id,
    });

    const postWinner = checkPostVoteWinner(
      game,
      voteRes.eliminatedId,
      room.round,
      room.config.maxNights
    );
    game.pendingResolveWinner = postWinner
      ? { winner: postWinner.winner, reason: postWinner.reason }
      : undefined;
    game.phaseEndsAt = 0;

    this.emitPhaseAndNarration(room, narration.artKey, narration);
  }

  private finishResolve(room: Room): void {
    if (room.phase !== 'RESOLVE' || !room.game) return;
    const pending = room.game.pendingResolveWinner;
    room.game.pendingResolveWinner = undefined;
    if (pending) {
      this.enterGameOver(room, pending.winner, pending.reason);
    } else {
      room.round += 1;
      this.enterNight(room);
    }
  }

  private enterGameOver(
    room: Room,
    winner: Winner,
    reason: VictoryReason
  ): void {
    this.clearTimers(room);
    room.phase = 'GAME_OVER';
    const game = room.game!;
    const det = room.players.find((p) => p.id === game.detectiveId);
    const narration = buildNarration(reason, {
      name: det?.name ?? 'Detetive',
    });

    const roles: Record<string, RoleId> = {};
    for (const p of room.players) {
      if (p.role) roles[p.id] = p.role;
    }

    const payload = {
      winner,
      reason,
      roles,
      narration,
    };
    game.gameOver = payload;
    game.phaseEndsAt = 0;

    this.emitPhaseAndNarration(room, narration.artKey, narration);
    this.io.to(room.code).emit('game:over', payload);
  }

  rematch(room: Room, actorId: string): void {
    if (room.hostId !== actorId) {
      throw new RoomError('NOT_HOST', 'Apenas o admin pode iniciar revanche.');
    }
    if (room.phase !== 'GAME_OVER') {
      throw new RoomError('INVALID_PHASE', 'A partida ainda não terminou.');
    }
    this.clearTimers(room);
    room.players = room.players.filter((p) => !p.isBot);
    for (const p of room.players) {
      p.alive = true;
      p.role = undefined;
      p.roleAcked = false;
    }
    room.phase = 'LOBBY';
    room.round = 0;
    room.game = undefined;
    room.lastNarration = undefined;
    room.botMemories.clear();
    room.lastActivity = Date.now();
    this.emitRoomState(room);
  }
}
