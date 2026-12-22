import { afterEach, describe, expect, it } from 'vitest';
import { io as ioClient, Socket } from 'socket.io-client';
import { createServer, AppServer } from '../src/index.js';

function connectClient(url: string): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = ioClient(url, {
      transports: ['websocket'],
      forceNew: true,
    });
    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', reject);
  });
}

function emitAck<T = Record<string, unknown>>(
  socket: Socket,
  event: string,
  payload?: unknown
): Promise<T> {
  return new Promise((resolve) => {
    socket.emit(event, payload, (res: T) => resolve(res));
  });
}

describe('integration Socket.IO', () => {
  const servers: AppServer[] = [];
  const sockets: Socket[] = [];

  afterEach(async () => {
    for (const s of sockets) s.disconnect();
    sockets.length = 0;
    for (const srv of servers) await srv.stop();
    servers.length = 0;
  });

  it('1 human + 5 bots plays autonomously to GAME_OVER without leaking roles', async () => {
    const srv = createServer({ timingScale: 0.004, botSeed: 1234 });
    servers.push(srv);
    const addr = await srv.start(0, '127.0.0.1');

    const client = await connectClient(addr);
    sockets.push(client);

    const publicPayloads: unknown[] = [];
    let myRoleCard: { roleId: string } | null = null;
    let gameOverPayload: { winner: string; roles: Record<string, string> } | null = null;

    client.on('room:state', (d) => publicPayloads.push(d));
    client.on('game:phase', (d) => publicPayloads.push(d));
    client.on('game:opinion', (d) => publicPayloads.push(d));
    client.on('game:vote:cast', (d) => publicPayloads.push(d));
    client.on('game:vote:result', (d) => publicPayloads.push(d));
    client.on('game:role', (d) => {
      myRoleCard = d;
    });

    const overPromise = new Promise<void>((resolve) => {
      client.on('game:over', (d) => {
        gameOverPayload = d;
        resolve();
      });
    });

    const createRes = await emitAck<{ ok: boolean; code: string; playerId: string; token: string }>(
      client,
      'room:create',
      { name: 'Alice', avatar: 'avatar_01' }
    );
    expect(createRes.ok).toBe(true);
    expect(createRes.code).toHaveLength(6);

    const startRes = await emitAck<{ ok: boolean }>(client, 'room:start');
    expect(startRes.ok).toBe(true);

    await emitAck(client, 'game:ackRole');

    // Wait for bots + timers to finish the match
    await overPromise;

    expect(myRoleCard).not.toBeNull();
    expect(gameOverPayload).not.toBeNull();
    expect(Object.keys(gameOverPayload!.roles)).toHaveLength(6);
    expect(['vila', 'detetive', 'assassino']).toContain(gameOverPayload!.winner);

    // Ensure NO public payload leaked role, token, or socketId
    const serialized = JSON.stringify(publicPayloads);
    expect(serialized).not.toContain('"role":');
    expect(serialized).not.toContain('"token":');
    expect(serialized).not.toContain('"socketId":');
    expect(serialized).not.toContain(createRes.token);
  });

  it('6 humans create no bots and support token reconnection', async () => {
    const srv = createServer({ timingScale: 0.02 });
    servers.push(srv);
    const addr = await srv.start(0, '127.0.0.1');

    const host = await connectClient(addr);
    sockets.push(host);
    const cRes = await emitAck<{ ok: boolean; code: string; token: string }>(
      host,
      'room:create',
      { name: 'Host', avatar: 'avatar_01' }
    );

    // Disable bots and try to start with 1 human -> fails
    await emitAck(host, 'room:config', { fillWithBots: false });
    const failStart = await emitAck<{ ok: boolean; error?: { code: string } }>(
      host,
      'room:start'
    );
    expect(failStart.ok).toBe(false);
    expect(failStart.error?.code).toBe('NOT_ENOUGH_PLAYERS');

    // Join 5 more humans
    let latestState: { players: Array<{ isBot: boolean }> } | null = null;
    host.on('room:state', (s) => {
      latestState = s;
    });

    const joinedTokens: string[] = [];
    for (let i = 2; i <= 6; i++) {
      const c = await connectClient(addr);
      sockets.push(c);
      const j = await emitAck<{ ok: boolean; token: string }>(c, 'room:join', {
        code: cRes.code,
        name: `Player ${i}`,
        avatar: `avatar_0${i}`,
      });
      expect(j.ok).toBe(true);
      joinedTokens.push(j.token);
    }

    const okStart = await emitAck<{ ok: boolean }>(host, 'room:start');
    expect(okStart.ok).toBe(true);
    expect(latestState!.players).toHaveLength(6);
    expect(latestState!.players.every((p) => !p.isBot)).toBe(true);

    // Test reconnection with host token on a new socket
    host.disconnect();
    const reconnectedSocket = await connectClient(addr);
    sockets.push(reconnectedSocket);
    const recRes = await emitAck<{ ok: boolean; code: string }>(
      reconnectedSocket,
      'room:reconnect',
      { token: cRes.token }
    );
    expect(recRes.ok).toBe(true);
    expect(recRes.code).toBe(cRes.code);
  });
});
