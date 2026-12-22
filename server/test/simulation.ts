import { assignRoles, RoleId } from '../src/game/roles.js';
import {
  checkPostVoteWinner,
  resolveAccusation,
  resolveNight,
  resolveVote,
  Winner,
} from '../src/game/resolver.js';
import {
  BotMemory,
  BotPublicContext,
  createBotMemory,
  decideAssassinNight,
  decideDetectiveAccuse,
  decideDetectiveNight,
  decideDiscussionAction,
  decideVote,
  mulberry32,
} from '../src/bots/botBrain.js';
import type { Claim, Opinion, PublicPlayer, RoundLog } from '../src/rooms/room.js';

interface SimPlayer extends PublicPlayer {
  role: RoleId;
}

function simulateMatch(playerCount: number, maxNights: number, seed: number): {
  winner: Winner;
  reason: string;
  rounds: number;
} {
  const rng = mulberry32(seed);
  const intRng = (max: number) => Math.floor(rng() * max) % max;

  const basePlayers = Array.from({ length: playerCount }, (_, i) => ({
    id: `p_${i}`,
  }));
  const rolesMap = assignRoles(basePlayers, intRng);

  let assassinId = '';
  let detectiveId = '';
  const players: SimPlayer[] = basePlayers.map((p) => {
    const role = rolesMap.get(p.id)!;
    if (role === 'assassino') assassinId = p.id;
    if (role === 'detetive') detectiveId = p.id;
    return {
      id: p.id,
      name: p.id,
      avatar: 'avatar_01',
      isBot: true,
      connected: true,
      alive: true,
      roleAcked: true,
      role,
    };
  });

  const memories = new Map<string, BotMemory>();
  for (const p of players) memories.set(p.id, createBotMemory());

  const opinions: Opinion[] = [];
  const claims: Claim[] = [];
  const history: RoundLog[] = [];
  let detectiveUsedAccuse = false;
  let detectiveRevealed = false;

  for (let round = 1; ; round++) {
    const makeCtx = (p: SimPlayer): BotPublicContext => ({
      selfId: p.id,
      selfRole: p.role,
      round,
      players,
      opinions,
      claims,
      history,
      detectiveRevealedId: detectiveRevealed ? detectiveId : null,
    });

    // Night
    const det = players.find((p) => p.id === detectiveId)!;
    const ass = players.find((p) => p.id === assassinId)!;
    const investigateTarget = det.alive
      ? decideDetectiveNight(makeCtx(det), memories.get(det.id)!, rng) ?? undefined
      : undefined;
    const killTarget =
      round >= 2 && ass.alive
        ? decideAssassinNight(makeCtx(ass), rng) ?? undefined
        : undefined;

    const nightRes = resolveNight(
      {
        assassinId,
        detectiveId,
        detectiveUsedAccuse,
        detectiveRevealed,
        night: { killTarget, investigateTarget },
      },
      players,
      round
    );

    if (nightRes.victimId) {
      const v = players.find((p) => p.id === nightRes.victimId)!;
      v.alive = false;
    }

    if (nightRes.winner) {
      return {
        winner: nightRes.winner.winner,
        reason: nightRes.winner.reason,
        rounds: round,
      };
    }

    if (nightRes.investigation) {
      const mem = memories.get(det.id)!;
      mem.investigated.push(nightRes.investigation.targetId);
      if (nightRes.investigation.result === 'assassin') {
        mem.knownAssassinId = nightRes.investigation.targetId;
      } else {
        mem.knownInnocentIds.push(nightRes.investigation.targetId);
      }
    }

    // Discussion: detective accusation check
    if (det.alive && !detectiveUsedAccuse && !detectiveRevealed) {
      const accuseTarget = decideDetectiveAccuse(
        makeCtx(det),
        memories.get(det.id)!
      );
      if (accuseTarget) {
        detectiveUsedAccuse = true;
        const accRes = resolveAccusation(
          {
            assassinId,
            detectiveId,
            detectiveUsedAccuse: false,
            detectiveRevealed: false,
            night: {},
          },
          det.id,
          accuseTarget,
          players
        );
        if (accRes.winner) {
          return {
            winner: accRes.winner.winner,
            reason: accRes.winner.reason,
            rounds: round,
          };
        }
        detectiveRevealed = true;
      }
    }

    // Opinions
    for (const p of players) {
      if (!p.alive) continue;
      const decision = decideDiscussionAction(
        makeCtx(p),
        memories.get(p.id)!,
        rng
      );
      if (decision.opinion) {
        opinions.push({
          id: `${round}_${p.id}`,
          fromId: p.id,
          targetId: decision.opinion.targetId,
          type: decision.opinion.type,
          day: round,
        });
      }
      if (decision.claimDetective) {
        memories.get(p.id)!.claimedDetective = true;
        claims.push({ playerId: p.id, day: round });
      }
    }

    // Vote
    const votes: Record<string, string | null> = {};
    for (const p of players) {
      if (!p.alive) continue;
      votes[p.id] = decideVote(makeCtx(p), memories.get(p.id)!, rng);
    }

    const voteRes = resolveVote(players, votes);
    if (voteRes.eliminatedId) {
      players.find((p) => p.id === voteRes.eliminatedId)!.alive = false;
    }

    history.push({
      round,
      victimId: nightRes.victimId,
      investigatedId: nightRes.investigation?.targetId,
      investigationResult: nightRes.investigation?.result,
      votes,
      eliminatedId: voteRes.eliminatedId,
      tie: voteRes.tie,
    });

    const postWinner = checkPostVoteWinner(
      {
        assassinId,
        detectiveId,
        detectiveUsedAccuse,
        detectiveRevealed,
        night: {},
      },
      voteRes.eliminatedId,
      round,
      maxNights
    );
    if (postWinner) {
      return {
        winner: postWinner.winner,
        reason: postWinner.reason,
        rounds: round,
      };
    }
  }
}

const MATCHES_PER_SIZE = 10_000;
console.log('=== Vila da Paz — Simulação de Balanceamento (10.000 partidas/tamanho) ===');
for (const size of [6, 8, 10, 12]) {
  const counts: Record<Winner, number> = { vila: 0, detetive: 0, assassino: 0 };
  let totalRounds = 0;

  for (let i = 0; i < MATCHES_PER_SIZE; i++) {
    const res = simulateMatch(size, 6, size * 100_000 + i);
    counts[res.winner]++;
    totalRounds += res.rounds;
  }

  const pct = (n: number) => ((n / MATCHES_PER_SIZE) * 100).toFixed(1);
  const avgRounds = (totalRounds / MATCHES_PER_SIZE).toFixed(2);
  console.log(
    `${size} jogadores | Vila: ${pct(counts.vila)}% | Detetive: ${pct(counts.detetive)}% | Assassino: ${pct(counts.assassino)}% | Média rodadas: ${avgRounds}`
  );
}
