import type { Server, Socket } from 'socket.io';
import { z } from 'zod';
import { publicRoom } from '../rooms/room.js';
import { RoomError, RoomManager } from '../rooms/roomManager.js';
import { GameStateMachine } from '../game/stateMachine.js';
import { createRateLimiter, requirePlayerInRoom } from './auth.js';

const createRoomSchema = z.object({
  name: z.string(),
  avatar: z.string(),
});

const joinRoomSchema = z.object({
  code: z.string().min(4).max(12),
  name: z.string().optional(),
  avatar: z.string().optional(),
  token: z.string().optional(),
});

const configSchema = z.object({
  pace: z.enum(['rapido', 'normal', 'longo']).optional(),
  nightSeconds: z.number().optional(),
  discussionSeconds: z.number().optional(),
  voteSeconds: z.number().optional(),
  maxNights: z.number().optional(),
  fillWithBots: z.boolean().optional(),
});

const targetSchema = z.object({
  targetId: z.string().min(1),
});

const opinionSchema = z.object({
  targetId: z.string().min(1),
  type: z.enum(['distrust', 'trust']),
  line: z.string().trim().max(200).optional(),
});

const reportSchema = z.object({
  opinionId: z.string().min(1),
});

const advanceSchema = z
  .object({
    direction: z.enum(['next', 'back']).optional(),
  })
  .optional();

const voteSchema = z.object({
  targetId: z.string().min(1).nullable(),
});

type AckFn = (res: Record<string, unknown>) => void;

export function registerSocketHandlers(
  io: Server,
  roomManager: RoomManager,
  sm: GameStateMachine
): void {
  const limiter = createRateLimiter(20, 60);

  io.on('connection', (socket: Socket) => {
    const sendError = (err: unknown, ack?: AckFn) => {
      const code = err instanceof RoomError ? err.code : 'BAD_REQUEST';
      const message =
        err instanceof Error ? err.message : 'Erro inesperado.';
      if (ack) {
        ack({ ok: false, error: { code, message } });
      }
      socket.emit('error', { code, message });
    };

    const guardRate = (ack?: AckFn): boolean => {
      if (!limiter.allow(socket.id)) {
        sendError(
          new RoomError('RATE_LIMIT', 'Muitas requisições. Aguarde um segundo.'),
          ack
        );
        return false;
      }
      return true;
    };

    socket.on('room:create', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const data = createRoomSchema.parse(rawPayload);
        const { room, player } = roomManager.createRoom(
          data.name,
          data.avatar,
          socket.id
        );
        socket.data.token = player.token;
        socket.join(room.code);
        ack?.({
          ok: true,
          code: room.code,
          playerId: player.id,
          token: player.token,
        });
        sm.emitRoomState(room);
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('room:join', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      const ip = socket.handshake.address ?? 'unknown';
      if (!limiter.allowJoinIp(ip)) {
        sendError(
          new RoomError('RATE_LIMIT', 'Muitas tentativas de entrada.'),
          ack
        );
        return;
      }
      try {
        const data = joinRoomSchema.parse(rawPayload);
        const { room, player, reconnected } = roomManager.joinRoom(
          data.code,
          data.name ?? 'Jogador',
          data.avatar ?? 'avatar_01',
          socket.id,
          data.token
        );
        socket.data.token = player.token;
        socket.join(room.code);
        ack?.({
          ok: true,
          code: room.code,
          playerId: player.id,
          token: player.token,
          reconnected,
        });
        sm.emitRoomState(room);
        if (reconnected) {
          socket.emit('game:phase', {
            phase: room.phase,
            round: room.round,
            endsAt: room.game?.phaseEndsAt ?? 0,
            artKey: room.lastNarration?.artKey ?? 'bg_lobby',
            narrationId: room.lastNarration?.id,
            prologueSlide: room.game?.prologueSlide ?? 1,
          });
          if (room.lastNarration) {
            socket.emit('game:narration', room.lastNarration);
          }
          sm.sendPrivateReconnectState(room, player);
        }
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('room:reconnect', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { token } = z.object({ token: z.string().min(1) }).parse(rawPayload);
        const found = roomManager.reconnectByToken(token, socket.id);
        if (!found) {
          throw new RoomError('SESSION_EXPIRED', 'Sala encerrada ou sessão expirada.');
        }
        const { room, player } = found;
        socket.data.token = player.token;
        socket.join(room.code);
        ack?.({
          ok: true,
          code: room.code,
          playerId: player.id,
          token: player.token,
          state: publicRoom(room),
        });
        sm.emitRoomState(room);
        socket.emit('game:phase', {
          phase: room.phase,
          round: room.round,
          endsAt: room.game?.phaseEndsAt ?? 0,
          artKey: room.lastNarration?.artKey ?? 'bg_lobby',
          narrationId: room.lastNarration?.id,
          prologueSlide: room.game?.prologueSlide ?? 1,
        });
        if (room.lastNarration) {
          socket.emit('game:narration', room.lastNarration);
        }
        sm.sendPrivateReconnectState(room, player);
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('room:config', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const patch = configSchema.parse(rawPayload);
        roomManager.updateConfig(room, player.id, patch);
        ack?.({ ok: true });
        sm.emitRoomState(room);
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('room:start', (_raw: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        sm.startGame(room, player.id);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('room:rematch', (_raw: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        sm.rematch(room, player.id);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('room:leave', (_raw: unknown, ack?: AckFn) => {
      try {
        const found = roomManager.getRoomBySocket(socket.id);
        if (found) {
          const { room, player } = found;
          socket.leave(room.code);
          socket.data.token = undefined;
          const destroyed = roomManager.removePlayer(room, player.id);
          if (!destroyed) {
            sm.onPlayerRemoved(room);
            sm.emitRoomState(room);
          }
        }
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('game:ackRole', (_raw: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        sm.ackRole(room, player.id);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('game:advance', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const data = advanceSchema.parse(rawPayload ?? {});
        sm.advanceByHost(room, player.id, data?.direction ?? 'next');
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('night:act', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const { targetId } = targetSchema.parse(rawPayload);
        sm.submitNightAction(room, player.id, targetId);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('day:opinion', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const { targetId, type, line } = opinionSchema.parse(rawPayload);
        sm.submitOpinion(room, player.id, targetId, type, line);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('day:reportOpinion', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const { opinionId } = reportSchema.parse(rawPayload);
        sm.reportOpinion(room, player.id, opinionId);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('day:claimDetective', (_raw: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        sm.submitClaimDetective(room, player.id);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('day:accuse', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const { targetId } = targetSchema.parse(rawPayload);
        sm.submitAccusation(room, player.id, targetId);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('day:vote', (rawPayload: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        const { targetId } = voteSchema.parse(rawPayload);
        sm.submitVote(room, player.id, targetId);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('day:endDiscussion', (_raw: unknown, ack?: AckFn) => {
      if (!guardRate(ack)) return;
      try {
        const { room, player } = requirePlayerInRoom(roomManager, socket);
        sm.endDiscussion(room, player.id);
        ack?.({ ok: true });
      } catch (err) {
        sendError(err, ack);
      }
    });

    socket.on('disconnect', () => {
      const found = roomManager.handleDisconnect(socket.id);
      if (found) {
        sm.onPresenceChanged(found.room);
        sm.emitRoomState(found.room);
      }
    });
  });
}
