import type { RoleId } from '../game/roles.js';
import type { Claim, Opinion, PublicPlayer, RoundLog } from '../rooms/room.js';

export type Rng = () => number; // returns [0, 1)

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface BotMemory {
  investigated: string[];
  knownInnocentIds: string[];
  knownAssassinId?: string;
  opinionDoneDay: number;
  claimedDetective: boolean;
}

export function createBotMemory(): BotMemory {
  return {
    investigated: [],
    knownInnocentIds: [],
    knownAssassinId: undefined,
    opinionDoneDay: 0,
    claimedDetective: false,
  };
}

export interface BotPublicContext {
  selfId: string;
  selfRole: RoleId;
  round: number;
  players: readonly PublicPlayer[];
  opinions: readonly Opinion[];
  claims: readonly Claim[];
  history: readonly RoundLog[];
  detectiveRevealedId: string | null;
}

function getLivingCandidates(ctx: BotPublicContext): PublicPlayer[] {
  return ctx.players.filter((p) => p.alive && p.id !== ctx.selfId);
}

/**
 * Computes suspicion score for every alive candidate (never includes self).
 * Uses ONLY public signals + the bot's own private knowledge.
 */
export function computeSuspicionScores(
  ctx: BotPublicContext,
  memory: BotMemory,
  rng: Rng
): Record<string, number> {
  const candidates = getLivingCandidates(ctx);
  const scores: Record<string, number> = {};

  for (const c of candidates) {
    // Base random noise 0..1.5
    let score = rng() * 1.5;

    // Publicly revealed detective is cleared
    if (ctx.detectiveRevealedId === c.id) {
      scores[c.id] = Number.NEGATIVE_INFINITY;
      continue;
    }

    // Detective's private cleared innocents
    if (ctx.selfRole === 'detetive' && memory.knownInnocentIds.includes(c.id)) {
      scores[c.id] = Number.NEGATIVE_INFINITY;
      continue;
    }
    if (ctx.selfRole === 'detetive' && memory.knownAssassinId === c.id) {
      scores[c.id] = 1000;
      continue;
    }

    // +2 if this candidate distrusted the bot
    const distrustedMe = ctx.opinions.some(
      (o) => o.fromId === c.id && o.targetId === ctx.selfId && o.type === 'distrust'
    );
    if (distrustedMe) score += 2;

    // +1 for each distrust received from third parties
    const thirdPartyDistrusts = ctx.opinions.filter(
      (o) => o.targetId === c.id && o.fromId !== ctx.selfId && o.type === 'distrust'
    ).length;
    score += thirdPartyDistrusts * 1;

    // +1.5 if candidate voted for this bot in past rounds
    const votedForMe = ctx.history.some((h) => h.votes[c.id] === ctx.selfId);
    if (votedForMe) score += 1.5;

    // +1 if candidate voted for someone who was later publicly cleared (eliminated innocent or revealed detective)
    const clearedIds = new Set<string>();
    if (ctx.detectiveRevealedId) clearedIds.add(ctx.detectiveRevealedId);
    for (const h of ctx.history) {
      if (h.eliminatedId) clearedIds.add(h.eliminatedId);
    }
    const votedCleared = ctx.history.some((h) => {
      const target = h.votes[c.id];
      return target !== null && target !== undefined && clearedIds.has(target);
    });
    if (votedCleared) score += 1;

    scores[c.id] = score;
  }

  return scores;
}

export function sortBySuspicionDesc(scores: Record<string, number>): string[] {
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

export function decideDetectiveNight(
  ctx: BotPublicContext,
  memory: BotMemory,
  rng: Rng
): string | null {
  const candidates = getLivingCandidates(ctx);
  if (candidates.length === 0) return null;

  const uninvestigated = candidates.filter((c) => !memory.investigated.includes(c.id));
  const pool = uninvestigated.length > 0 ? uninvestigated : candidates;
  const idx = Math.floor(rng() * pool.length) % pool.length;
  return pool[idx].id;
}

export function decideAssassinNight(
  ctx: BotPublicContext,
  rng: Rng
): string | null {
  if (ctx.round < 2) return null;
  const candidates = getLivingCandidates(ctx);
  if (candidates.length === 0) return null;

  let bestId = candidates[0].id;
  let bestScore = Number.NEGATIVE_INFINITY;

  const claimedSet = new Set(ctx.claims.map((c) => c.playerId));
  if (ctx.detectiveRevealedId) claimedSet.add(ctx.detectiveRevealedId);

  for (const c of candidates) {
    let score = rng(); // 0..1 noise

    // +3 for declared/revealed Detective
    if (claimedSet.has(c.id)) score += 3;

    // +2 for someone who distrusted the assassin today
    const distrustedToday = ctx.opinions.some(
      (o) =>
        o.day === ctx.round &&
        o.fromId === c.id &&
        o.targetId === ctx.selfId &&
        o.type === 'distrust'
    );
    if (distrustedToday) score += 2;

    // +1.5 for someone who voted against assassin in history
    const votedAgainstMe = ctx.history.some((h) => h.votes[c.id] === ctx.selfId);
    if (votedAgainstMe) score += 1.5;

    // +1 for any distrust on assassin
    const totalDistrustOnMe = ctx.opinions.filter(
      (o) => o.fromId === c.id && o.targetId === ctx.selfId && o.type === 'distrust'
    ).length;
    score += totalDistrustOnMe * 1;

    // +0.5 for very active players (2+ opinions)
    const activity = ctx.opinions.filter((o) => o.fromId === c.id).length;
    if (activity >= 2) score += 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestId = c.id;
    }
  }

  return bestId;
}

export function decideDetectiveAccuse(
  ctx: BotPublicContext,
  memory: BotMemory
): string | null {
  if (ctx.selfRole !== 'detetive') return null;
  if (!memory.knownAssassinId) return null;
  const alive = ctx.players.some((p) => p.id === memory.knownAssassinId && p.alive);
  return alive ? memory.knownAssassinId : null;
}

export interface DiscussionDecision {
  opinion?: { targetId: string; type: 'distrust' | 'trust' };
  claimDetective?: { targetNameForBluff?: string };
}

export function decideDiscussionAction(
  ctx: BotPublicContext,
  memory: BotMemory,
  rng: Rng
): DiscussionDecision {
  const candidates = getLivingCandidates(ctx);
  if (candidates.length === 0) return {};

  const scores = computeSuspicionScores(ctx, memory, rng);
  const ranked = sortBySuspicionDesc(scores);

  if (ctx.selfRole === 'assassino') {
    const decision: DiscussionDecision = {};
    const distrustsOnMeToday = ctx.opinions.filter(
      (o) => o.day === ctx.round && o.targetId === ctx.selfId && o.type === 'distrust'
    );

    // If someone claimed detective, target them with distrust
    const claimant = ctx.claims.find(
      (c) => c.playerId !== ctx.selfId && candidates.some((p) => p.id === c.playerId)
    );

    if (claimant) {
      decision.opinion = { targetId: claimant.playerId, type: 'distrust' };
    } else if (distrustsOnMeToday.length > 0) {
      const accuserId = distrustsOnMeToday[0].fromId;
      if (candidates.some((p) => p.id === accuserId)) {
        decision.opinion = { targetId: accuserId, type: 'distrust' };
      }
    }

    if (!decision.opinion && ranked.length > 0) {
      decision.opinion = { targetId: ranked[0], type: 'distrust' };
    }

    // If heavily accused (2+ distrusts today) and hasn't claimed yet, 30% chance to bluff Detective
    if (
      distrustsOnMeToday.length >= 2 &&
      !memory.claimedDetective &&
      rng() < 0.3
    ) {
      const target = candidates.find((c) => c.id === decision.opinion?.targetId);
      decision.claimDetective = { targetNameForBluff: target?.name };
    }

    return decision;
  }

  // Villager (or Detective who hasn't accused yet)
  if (ranked.length === 0) return {};

  // 65% distrust most suspicious, 35% trust least suspicious
  if (rng() < 0.65 || ranked.length === 1) {
    return {
      opinion: { targetId: ranked[0], type: 'distrust' },
    };
  }
  const leastSuspiciousId = ranked[ranked.length - 1];
  return {
    opinion: { targetId: leastSuspiciousId, type: 'trust' },
  };
}

export function decideVote(
  ctx: BotPublicContext,
  memory: BotMemory,
  rng: Rng
): string | null {
  const candidates = getLivingCandidates(ctx);
  if (candidates.length === 0) return null;

  const scores = computeSuspicionScores(ctx, memory, rng);
  const ranked = sortBySuspicionDesc(scores).filter(
    (id) => scores[id] !== Number.NEGATIVE_INFINITY
  );

  if (ranked.length === 0) {
    return null;
  }

  // 25% chance to pick randomly among top 3 most suspicious
  if (ranked.length > 1 && rng() < 0.25) {
    const topK = ranked.slice(0, Math.min(3, ranked.length));
    const idx = Math.floor(rng() * topK.length) % topK.length;
    return topK[idx];
  }

  return ranked[0];
}
