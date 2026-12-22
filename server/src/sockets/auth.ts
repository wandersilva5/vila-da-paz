import type { Socket } from 'socket.io';
import type { Player, Room } from '../rooms/room.js';
import { RoomError, RoomManager } from '../rooms/roomManager.js';

export interface SocketRateLimiter {
  allow(socketId: string): boolean;
  allowJoinIp(ip: string): boolean;
}

export function createRateLimiter(
  maxEventsPerSec = 15,
  maxJoinsPerMin = 30
): SocketRateLimiter {
  const eventBuckets = new Map<string, { count: number; resetAt: number }>();
  const joinBuckets = new Map<string, { count: number; resetAt: number }>();

  return {
    allow(socketId: string): boolean {
      const now = Date.now();
      const b = eventBuckets.get(socketId);
      if (!b || now >= b.resetAt) {
        eventBuckets.set(socketId, { count: 1, resetAt: now + 1000 });
        return true;
      }
      b.count += 1;
      return b.count <= maxEventsPerSec;
    },
    allowJoinIp(ip: string): boolean {
      const now = Date.now();
      const b = joinBuckets.get(ip);
      if (!b || now >= b.resetAt) {
        joinBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
        return true;
      }
      b.count += 1;
      return b.count <= maxJoinsPerMin;
    },
  };
}

export function requirePlayerInRoom(
  roomManager: RoomManager,
  socket: Socket
): { room: Room; player: Player } {
  const token = socket.data.token as string | undefined;
  if (token) {
    const found = roomManager.reconnectByToken(token, socket.id);
    if (found) return found;
  }
  const bySocket = roomManager.getRoomBySocket(socket.id);
  if (bySocket) return bySocket;
  throw new RoomError('UNAUTHORIZED', 'Jogador não autenticado em nenhuma sala.');
}
