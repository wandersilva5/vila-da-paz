import { describe, expect, it } from 'vitest';
import {
  BotPublicContext,
  createBotMemory,
  decideAssassinNight,
  decideDetectiveAccuse,
  decideDetectiveNight,
  decideVote,
  mulberry32,
} from '../src/bots/botBrain.js';
import type { PublicPlayer } from '../src/rooms/room.js';

function makePublicPlayers(): PublicPlayer[] {
  return ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'].map((id) => ({
    id,
    name: id.toUpperCase(),
    avatar: 'avatar_01',
    isBot: true,
    connected: true,
    alive: true,
    roleAcked: true,
  }));
}

describe('botBrain', () => {
  it('detective bot accuses when assassin is known and alive', () => {
    const ctx: BotPublicContext = {
      selfId: 'b1',
      selfRole: 'detetive',
      round: 2,
      players: makePublicPlayers(),
      opinions: [],
      claims: [],
      history: [],
      detectiveRevealedId: null,
    };
    const mem = createBotMemory();
    mem.knownAssassinId = 'b4';
    expect(decideDetectiveAccuse(ctx, mem)).toBe('b4');
  });

  it('detective bot prioritizes uninvestigated living players', () => {
    const ctx: BotPublicContext = {
      selfId: 'b1',
      selfRole: 'detetive',
      round: 2,
      players: makePublicPlayers(),
      opinions: [],
      claims: [],
      history: [],
      detectiveRevealedId: null,
    };
    const mem = createBotMemory();
    mem.investigated = ['b2', 'b3', 'b4', 'b5'];
    const target = decideDetectiveNight(ctx, mem, mulberry32(42));
    expect(target).toBe('b6');
  });

  it('assassin bot prioritizes player who claimed detective', () => {
    const ctx: BotPublicContext = {
      selfId: 'b1',
      selfRole: 'assassino',
      round: 2,
      players: makePublicPlayers(),
      opinions: [],
      claims: [{ playerId: 'b5', day: 1 }],
      history: [],
      detectiveRevealedId: null,
    };
    const target = decideAssassinNight(ctx, mulberry32(7));
    expect(target).toBe('b5');
  });

  it('bot never votes for itself and skips revealed detective', () => {
    const ctx: BotPublicContext = {
      selfId: 'b1',
      selfRole: 'padeiro',
      round: 2,
      players: makePublicPlayers(),
      opinions: [
        { id: '1', fromId: 'b2', targetId: 'b3', type: 'distrust', day: 1 },
        { id: '2', fromId: 'b4', targetId: 'b3', type: 'distrust', day: 1 },
      ],
      claims: [],
      history: [],
      detectiveRevealedId: 'b3',
    };
    const mem = createBotMemory();
    const vote = decideVote(ctx, mem, mulberry32(123));
    expect(vote).not.toBe('b1');
    expect(vote).not.toBe('b3');
  });

  it('deterministic seed produces identical vote', () => {
    const ctx: BotPublicContext = {
      selfId: 'b1',
      selfRole: 'pastor',
      round: 1,
      players: makePublicPlayers(),
      opinions: [],
      claims: [],
      history: [],
      detectiveRevealedId: null,
    };
    const v1 = decideVote(ctx, createBotMemory(), mulberry32(999));
    const v2 = decideVote(ctx, createBotMemory(), mulberry32(999));
    expect(v1).toBe(v2);
  });
});
