import { describe, expect, it } from 'vitest';
import {
  checkPostVoteWinner,
  MinimalPlayer,
  ResolvableGameState,
  resolveAccusation,
  resolveNight,
  resolveVote,
} from '../src/game/resolver.js';

function makePlayers(): MinimalPlayer[] {
  return [
    { id: 'a', alive: true, role: 'assassino' },
    { id: 'd', alive: true, role: 'detetive' },
    { id: 'v1', alive: true, role: 'padeiro' },
    { id: 'v2', alive: true, role: 'pastor' },
    { id: 'v3', alive: true, role: 'campones' },
    { id: 'v4', alive: true, role: 'ferreiro' },
  ];
}

function makeGame(
  night: ResolvableGameState['night'] = {}
): ResolvableGameState {
  return {
    assassinId: 'a',
    detectiveId: 'd',
    detectiveUsedAccuse: false,
    detectiveRevealed: false,
    night,
  };
}

describe('resolver', () => {
  it('night 1 never kills even if killTarget is somehow set, and detective investigates', () => {
    const players = makePlayers();
    const res = resolveNight(
      makeGame({ killTarget: 'v1', investigateTarget: 'a' }),
      players,
      1
    );
    expect(res.victimId).toBeUndefined();
    expect(res.detectiveDied).toBe(false);
    expect(res.investigation).toEqual({ targetId: 'a', result: 'assassin' });
    expect(res.winner).toBeNull();
  });

  it('night 2+ kills villager and reveals innocent investigation', () => {
    const players = makePlayers();
    const res = resolveNight(
      makeGame({ killTarget: 'v1', investigateTarget: 'v2' }),
      players,
      2
    );
    expect(res.victimId).toBe('v1');
    expect(res.detectiveDied).toBe(false);
    expect(res.investigation).toEqual({ targetId: 'v2', result: 'innocent' });
    expect(res.winner).toBeNull();
  });

  it('night 2+ killing detective ends game immediately even if detective investigated assassin', () => {
    const players = makePlayers();
    const res = resolveNight(
      makeGame({ killTarget: 'd', investigateTarget: 'a' }),
      players,
      2
    );
    expect(res.victimId).toBe('d');
    expect(res.detectiveDied).toBe(true);
    expect(res.winner).toEqual({
      winner: 'assassino',
      reason: 'fim_assassino_detetive',
    });
  });

  it('accusation correct wins for detective; wrong reveals detective', () => {
    const players = makePlayers();
    const ok = resolveAccusation(makeGame(), 'd', 'a', players);
    expect(ok).toEqual({
      correct: true,
      winner: { winner: 'detetive', reason: 'fim_detetive' },
    });

    const wrong = resolveAccusation(makeGame(), 'd', 'v1', players);
    expect(wrong).toEqual({
      correct: false,
      revealedId: 'd',
      winner: null,
    });
  });

  it('forbids non-detective or second accusation', () => {
    const players = makePlayers();
    expect(() => resolveAccusation(makeGame(), 'v1', 'a', players)).toThrow();
    const used = { ...makeGame(), detectiveUsedAccuse: true };
    expect(() => resolveAccusation(used, 'd', 'a', players)).toThrow();
  });

  it('vote tie eliminates nobody; plurality eliminates highest', () => {
    const players = makePlayers();
    const tieRes = resolveVote(players, {
      a: 'v1',
      d: 'v2',
      v1: 'v2',
      v2: 'v1',
      v3: null,
      v4: null,
    });
    expect(tieRes.tie).toBe(true);
    expect(tieRes.eliminatedId).toBeUndefined();

    const winRes = resolveVote(players, {
      a: 'v1',
      d: 'a',
      v1: 'a',
      v2: 'a',
      v3: 'v1',
      v4: null,
    });
    expect(winRes.tie).toBe(false);
    expect(winRes.eliminatedId).toBe('a');
  });

  it('post-vote winner checks assassin, detective, and night limit', () => {
    const game = makeGame();
    expect(checkPostVoteWinner(game, 'a', 2, 6)).toEqual({
      winner: 'vila',
      reason: 'fim_vila',
    });
    expect(checkPostVoteWinner(game, 'd', 2, 6)).toEqual({
      winner: 'assassino',
      reason: 'fim_assassino_voto',
    });
    expect(checkPostVoteWinner(game, 'v1', 6, 6)).toEqual({
      winner: 'assassino',
      reason: 'fim_assassino_tempo',
    });
    expect(checkPostVoteWinner(game, 'v1', 6, 0)).toBeNull();
  });
});
