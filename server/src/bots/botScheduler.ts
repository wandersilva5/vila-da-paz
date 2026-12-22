import {
  BLUFF_CLAIM_LINES,
  DEFENSE_LINES,
  DISTRUST_LINES,
  TRUST_LINES,
  pickBotLine,
} from './botLines.js';
import {
  BotMemory,
  BotPublicContext,
  Rng,
  createBotMemory,
  decideAssassinNight,
  decideDetectiveAccuse,
  decideDetectiveNight,
  decideDiscussionAction,
  decideVote,
  mulberry32,
} from './botBrain.js';
import type { Player, Room } from '../rooms/room.js';
import { publicPlayer } from '../rooms/room.js';

export interface BotActionSink {
  submitNightAction(room: Room, playerId: string, targetId: string): void;
  submitOpinion(
    room: Room,
    playerId: string,
    targetId: string,
    type: 'distrust' | 'trust',
    line?: string
  ): void;
  submitClaimDetective(room: Room, playerId: string, line?: string): void;
  submitAccusation(room: Room, playerId: string, targetId: string): void;
  submitVote(room: Room, playerId: string, targetId: string | null): void;
}

export class BotScheduler {
  constructor(
    private readonly sink: BotActionSink,
    private readonly timingScale = 1,
    private readonly seedBase?: number
  ) {}

  private getRng(room: Room, botId: string, salt: number): Rng {
    if (this.seedBase !== undefined) {
      let hash = this.seedBase ^ salt ^ (room.round * 7919);
      for (let i = 0; i < botId.length; i++) {
        hash = (hash * 31 + botId.charCodeAt(i)) | 0;
      }
      return mulberry32(hash);
    }
    return Math.random;
  }

  initMemories(room: Room): void {
    room.botMemories.clear();
    for (const p of room.players) {
      if (p.isBot) {
        room.botMemories.set(p.id, createBotMemory());
      }
    }
  }

  getMemory(room: Room, botId: string): BotMemory {
    let mem = room.botMemories.get(botId) as BotMemory | undefined;
    if (!mem) {
      mem = createBotMemory();
      room.botMemories.set(botId, mem);
    }
    return mem;
  }

  recordDetectiveResult(
    room: Room,
    targetId: string,
    result: 'innocent' | 'assassin'
  ): void {
    const det = room.players.find(
      (p) => p.isBot && p.role === 'detetive'
    );
    if (!det) return;
    const mem = this.getMemory(room, det.id);
    if (!mem.investigated.includes(targetId)) {
      mem.investigated.push(targetId);
    }
    if (result === 'assassin') {
      mem.knownAssassinId = targetId;
    } else if (!mem.knownInnocentIds.includes(targetId)) {
      mem.knownInnocentIds.push(targetId);
    }
  }

  clearBotTimers(room: Room): void {
    for (const t of room.botTimers) {
      clearTimeout(t);
    }
    room.botTimers.clear();
  }

  private buildContext(room: Room, bot: Player): BotPublicContext {
    const game = room.game!;
    return {
      selfId: bot.id,
      selfRole: bot.role!,
      round: room.round,
      players: room.players.map(publicPlayer),
      opinions: game.opinions,
      claims: game.claims,
      history: game.history,
      detectiveRevealedId: game.detectiveRevealed ? game.detectiveId : null,
    };
  }

  private schedule(room: Room, delayMs: number, fn: () => void): void {
    const scaled = Math.max(10, Math.round(delayMs * this.timingScale));
    const t = setTimeout(() => {
      room.botTimers.delete(t);
      fn();
    }, scaled);
    t.unref();
    room.botTimers.add(t);
  }

  scheduleNight(room: Room): void {
    this.clearBotTimers(room);
    if (room.phase !== 'NIGHT' || !room.game) return;

    const nightMs = room.config.nightSeconds * 1000;
    for (const bot of room.players) {
      if (!bot.isBot || !bot.alive) continue;
      if (bot.role !== 'detetive' && bot.role !== 'assassino') continue;
      if (bot.role === 'assassino' && room.round < 2) continue;

      const rng = this.getRng(room, bot.id, 101);
      const delayMs = 2000 + rng() * Math.min(8000, nightMs * 0.45);
      this.schedule(room, delayMs, () => {
        if (room.phase !== 'NIGHT' || !bot.alive) return;
        const ctx = this.buildContext(room, bot);
        const mem = this.getMemory(room, bot.id);
        const targetId =
          bot.role === 'detetive'
            ? decideDetectiveNight(ctx, mem, rng)
            : decideAssassinNight(ctx, rng);
        if (targetId) {
          this.sink.submitNightAction(room, bot.id, targetId);
        }
      });
    }
  }

  scheduleDiscussion(room: Room): void {
    this.clearBotTimers(room);
    if (room.phase !== 'DISCUSSION' || !room.game) return;

    const discussionMs = room.config.discussionSeconds * 1000;

    for (const bot of room.players) {
      if (!bot.isBot || !bot.alive) continue;
      const rng = this.getRng(room, bot.id, 202);
      const mem = this.getMemory(room, bot.id);

      // Detective bot with known assassin accuses quickly (3-8s)
      if (
        bot.role === 'detetive' &&
        !room.game.detectiveUsedAccuse &&
        !room.game.detectiveRevealed
      ) {
        const ctx = this.buildContext(room, bot);
        const accuseTarget = decideDetectiveAccuse(ctx, mem);
        if (accuseTarget) {
          const delayMs = 3000 + rng() * 5000;
          this.schedule(room, delayMs, () => {
            if (room.phase !== 'DISCUSSION' || !bot.alive) return;
            this.sink.submitAccusation(room, bot.id, accuseTarget);
          });
          continue;
        }
      }

      // Otherwise schedule 1 opinion between 5% and 25% of discussion time
      const delayMs = discussionMs * (0.05 + rng() * 0.2);
      this.schedule(room, delayMs, () => {
        if (room.phase !== 'DISCUSSION' || !bot.alive || !room.game) return;
        if (mem.opinionDoneDay === room.round) return;
        mem.opinionDoneDay = room.round;

        const ctx = this.buildContext(room, bot);
        const decision = decideDiscussionAction(ctx, mem, rng);

        if (decision.opinion) {
          const target = room.players.find(
            (p) => p.id === decision.opinion!.targetId
          );
          const targetedMe = room.game.opinions.some(
            (o) =>
              o.day === room.round &&
              o.targetId === bot.id &&
              o.type === 'distrust'
          );
          let line: string;
          if (decision.opinion.type === 'trust') {
            line = pickBotLine(TRUST_LINES, rng, target?.name);
          } else if (targetedMe && rng() < 0.35) {
            line = pickBotLine(DEFENSE_LINES, rng, target?.name);
          } else {
            line = pickBotLine(DISTRUST_LINES, rng, target?.name);
          }

          this.sink.submitOpinion(
            room,
            bot.id,
            decision.opinion.targetId,
            decision.opinion.type,
            line
          );
        }

        if (decision.claimDetective && !mem.claimedDetective) {
          mem.claimedDetective = true;
          const line = pickBotLine(
            BLUFF_CLAIM_LINES,
            rng,
            decision.claimDetective.targetNameForBluff
          );
          this.sink.submitClaimDetective(room, bot.id, line);
        }
      });
    }
  }

  scheduleVote(room: Room): void {
    this.clearBotTimers(room);
    if (room.phase !== 'VOTE' || !room.game) return;

    const voteMs = room.config.voteSeconds * 1000;
    for (const bot of room.players) {
      if (!bot.isBot || !bot.alive) continue;
      const rng = this.getRng(room, bot.id, 303);
      const delayMs = voteMs * (0.2 + rng() * 0.5);

      this.schedule(room, delayMs, () => {
        if (room.phase !== 'VOTE' || !bot.alive) return;
        const ctx = this.buildContext(room, bot);
        const mem = this.getMemory(room, bot.id);
        const targetId = decideVote(ctx, mem, rng);
        this.sink.submitVote(room, bot.id, targetId);
      });
    }
  }
}
