import { AvatarId, Pace, PACE_PRESETS } from '../config.js';
import type { RoleId } from '../game/roles.js';
import type { NarrationPayload } from '../game/narration.js';
import type { Winner, VictoryReason } from '../game/resolver.js';

export type Phase =
  | 'LOBBY'
  | 'ROLE_REVEAL'
  | 'PROLOGUE'
  | 'NIGHT'
  | 'DAWN'
  | 'DISCUSSION'
  | 'VOTE'
  | 'RESOLVE'
  | 'GAME_OVER';

export interface RoomConfig {
  pace: Pace;
  nightSeconds: number;
  discussionSeconds: number;
  voteSeconds: number;
  maxNights: number; // 6 default, 0 = unlimited
  fillWithBots: boolean;
}

export interface Player {
  id: string;
  token: string;
  name: string;
  avatar: AvatarId;
  isBot: boolean;
  connected: boolean;
  alive: boolean;
  role?: RoleId;
  socketId?: string;
  roleAcked: boolean;
}

export interface Opinion {
  id: string;
  fromId: string;
  targetId: string;
  type: 'distrust' | 'trust';
  day: number;
  line?: string;
}

export interface Claim {
  playerId: string;
  day: number;
  line?: string;
}

export interface RoundLog {
  round: number;
  victimId?: string;
  investigatedId?: string;
  investigationResult?: 'innocent' | 'assassin';
  votes: Record<string, string | null>;
  eliminatedId?: string;
  tie?: boolean;
}

export interface GameState {
  assassinId: string;
  detectiveId: string;
  detectiveUsedAccuse: boolean;
  detectiveRevealed: boolean;
  prologueSlide: number; // 1..4
  night: {
    killTarget?: string;
    investigateTarget?: string;
  };
  lastDawnVictimId?: string;
  investigationResult?: {
    targetId: string;
    result: 'innocent' | 'assassin';
    narration: NarrationPayload;
  };
  votes: Record<string, string | null>;
  opinions: Opinion[];
  claims: Claim[];
  phaseEndsAt: number;
  pendingResolveWinner?: { winner: Winner; reason: VictoryReason };
  history: RoundLog[];
  gameOver?: {
    winner: Winner;
    reason: VictoryReason;
    narration: NarrationPayload;
    roles: Record<string, RoleId>;
  };
}

export interface Room {
  code: string;
  hostId: string;
  createdAt: number;
  lastActivity: number;
  config: RoomConfig;
  phase: Phase;
  round: number;
  players: Player[];
  game?: GameState;
  lastNarration?: NarrationPayload;
  timers: Set<NodeJS.Timeout>;
  botTimers: Set<NodeJS.Timeout>;
  disconnectTimers: Map<string, NodeJS.Timeout>;
  botMemories: Map<string, unknown>;
}

export interface PublicPlayer {
  id: string;
  name: string;
  avatar: AvatarId;
  isBot: boolean;
  connected: boolean;
  alive: boolean;
  roleAcked: boolean;
}

export interface PublicRoomState {
  code: string;
  hostId: string;
  config: RoomConfig;
  phase: Phase;
  round: number;
  phaseEndsAt: number;
  prologueSlide: number;
  detectiveRevealedId: string | null;
  claims: Claim[];
  opinions: Opinion[];
  votedPlayerIds: string[];
  players: PublicPlayer[];
  lastNarration?: NarrationPayload;
}

export function defaultRoomConfig(): RoomConfig {
  return {
    pace: 'normal',
    ...PACE_PRESETS.normal,
    maxNights: 6,
    fillWithBots: true,
  };
}

export function publicPlayer(p: Player): PublicPlayer {
  return {
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    isBot: p.isBot,
    connected: p.connected,
    alive: p.alive,
    roleAcked: p.roleAcked,
  };
}

export function publicRoom(room: Room): PublicRoomState {
  return {
    code: room.code,
    hostId: room.hostId,
    config: { ...room.config },
    phase: room.phase,
    round: room.round,
    phaseEndsAt: room.game?.phaseEndsAt ?? 0,
    prologueSlide: room.game?.prologueSlide ?? 1,
    detectiveRevealedId: room.game?.detectiveRevealed ? room.game.detectiveId : null,
    claims: room.game ? [...room.game.claims] : [],
    opinions: room.game ? [...room.game.opinions] : [],
    votedPlayerIds: room.game ? Object.keys(room.game.votes) : [],
    players: room.players.map(publicPlayer),
    lastNarration: room.lastNarration,
  };
}
