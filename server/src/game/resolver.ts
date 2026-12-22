import type { RoleId } from './roles.js';

export type Winner = 'vila' | 'detetive' | 'assassino';

export type VictoryReason =
  | 'fim_vila'
  | 'fim_detetive'
  | 'fim_assassino_detetive'
  | 'fim_assassino_voto'
  | 'fim_assassino_tempo';

export interface MinimalPlayer {
  id: string;
  alive: boolean;
  role?: RoleId;
}

export interface ResolvableGameState {
  assassinId: string;
  detectiveId: string;
  detectiveUsedAccuse: boolean;
  detectiveRevealed: boolean;
  night: {
    killTarget?: string;
    investigateTarget?: string;
  };
}

export interface NightResolution {
  victimId?: string;
  detectiveDied: boolean;
  investigation?: {
    targetId: string;
    result: 'innocent' | 'assassin';
  };
  winner: { winner: Winner; reason: VictoryReason } | null;
}

export interface AccusationResolution {
  correct: boolean;
  revealedId?: string;
  winner: { winner: Winner; reason: VictoryReason } | null;
}

export interface VoteResolution {
  counts: Record<string, number>;
  abstained: number;
  tie: boolean;
  eliminatedId?: string;
}

export function resolveNight(
  game: ResolvableGameState,
  players: readonly MinimalPlayer[],
  round: number
): NightResolution {
  const aliveSet = new Set(players.filter((p) => p.alive).map((p) => p.id));

  // 1. Investigation calculation (valid on any night if detective is alive and target valid)
  let investigation: NightResolution['investigation'];
  const invTarget = game.night.investigateTarget;
  if (
    aliveSet.has(game.detectiveId) &&
    invTarget &&
    invTarget !== game.detectiveId &&
    aliveSet.has(invTarget)
  ) {
    investigation = {
      targetId: invTarget,
      result: invTarget === game.assassinId ? 'assassin' : 'innocent',
    };
  }

  // 2. Kill calculation (only from round >= 2)
  let victimId: string | undefined;
  const killTarget = game.night.killTarget;
  if (
    round >= 2 &&
    aliveSet.has(game.assassinId) &&
    killTarget &&
    killTarget !== game.assassinId &&
    aliveSet.has(killTarget)
  ) {
    victimId = killTarget;
  }

  const detectiveDied = victimId !== undefined && victimId === game.detectiveId;

  // 3. If detective died, assassin wins immediately ("descobriu tarde demais")
  const winner = detectiveDied
    ? { winner: 'assassino' as const, reason: 'fim_assassino_detetive' as const }
    : null;

  return {
    victimId,
    detectiveDied,
    investigation,
    winner,
  };
}

export function resolveAccusation(
  game: ResolvableGameState,
  actorId: string,
  targetId: string,
  players: readonly MinimalPlayer[]
): AccusationResolution {
  const actor = players.find((p) => p.id === actorId);
  const target = players.find((p) => p.id === targetId);
  if (
    !actor ||
    !actor.alive ||
    actorId !== game.detectiveId ||
    game.detectiveUsedAccuse ||
    game.detectiveRevealed
  ) {
    throw new Error('Jogador não autorizado a apontar.');
  }
  if (!target || !target.alive || targetId === actorId) {
    throw new Error('Alvo inválido para apontamento.');
  }

  if (targetId === game.assassinId) {
    return {
      correct: true,
      winner: { winner: 'detetive', reason: 'fim_detetive' },
    };
  }

  return {
    correct: false,
    revealedId: actorId,
    winner: null,
  };
}

export function resolveVote(
  players: readonly MinimalPlayer[],
  votes: Record<string, string | null>
): VoteResolution {
  const aliveIds = new Set(players.filter((p) => p.alive).map((p) => p.id));
  const counts: Record<string, number> = {};
  for (const id of aliveIds) {
    counts[id] = 0;
  }

  let abstained = 0;
  for (const voterId of aliveIds) {
    const targetId = votes[voterId] ?? null;
    if (!targetId || !aliveIds.has(targetId) || targetId === voterId) {
      abstained += 1;
      continue;
    }
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }

  let topCount = 0;
  let topIds: string[] = [];
  for (const [id, count] of Object.entries(counts)) {
    if (count > topCount) {
      topCount = count;
      topIds = [id];
    } else if (count === topCount && count > 0) {
      topIds.push(id);
    }
  }

  if (topCount === 0 || topIds.length !== 1) {
    return {
      counts,
      abstained,
      tie: true,
      eliminatedId: undefined,
    };
  }

  return {
    counts,
    abstained,
    tie: false,
    eliminatedId: topIds[0],
  };
}

export function checkPostVoteWinner(
  game: ResolvableGameState,
  eliminatedId: string | undefined,
  round: number,
  maxNights: number
): { winner: Winner; reason: VictoryReason } | null {
  if (eliminatedId === game.assassinId) {
    return { winner: 'vila', reason: 'fim_vila' };
  }
  if (eliminatedId === game.detectiveId) {
    return { winner: 'assassino', reason: 'fim_assassino_voto' };
  }
  if (maxNights > 0 && round >= maxNights) {
    return { winner: 'assassino', reason: 'fim_assassino_tempo' };
  }
  return null;
}
