import os from 'node:os';
import { pathToFileURL } from 'node:url';
import Fastify from 'fastify';
import { Server } from 'socket.io';
import { SERVER_HOST, SERVER_PORT } from './config.js';
import { RoomManager } from './rooms/roomManager.js';
import { GameStateMachine, StateMachineOptions } from './game/stateMachine.js';
import { registerLegalRoutes } from './legal.js';
import { registerSocketHandlers } from './sockets/handlers.js';

export interface AppServer {
  fastify: ReturnType<typeof Fastify>;
  io: Server;
  roomManager: RoomManager;
  stateMachine: GameStateMachine;
  start(port?: number, host?: string): Promise<string>;
  stop(): Promise<void>;
}

export function createServer(options: StateMachineOptions = {}): AppServer {
  const fastify = Fastify({ logger: false });
  const io = new Server(fastify.server, {
    cors: { origin: '*' },
  });

  let sm!: GameStateMachine;
  const roomManager = new RoomManager((room) => {
    sm?.emitRoomState(room);
  });
  sm = new GameStateMachine(io, roomManager, options);

  registerSocketHandlers(io, roomManager, sm);
  registerLegalRoutes(fastify);

  fastify.get('/health', async () => ({
    status: 'ok',
    game: 'Vila da Paz',
    rooms: roomManager.getRoomCount(),
  }));

  return {
    fastify,
    io,
    roomManager,
    stateMachine: sm,
    async start(port = SERVER_PORT, host = SERVER_HOST) {
      roomManager.startCleanupLoop();
      const address = await fastify.listen({ port, host });
      return address;
    },
    async stop() {
      roomManager.stopCleanupLoop();
      await io.close();
      await fastify.close();
    },
  };
}

function formatAddresses(address: string): string {
  const port = new URL(address).port;
  const urls = [`http://localhost:${port}`];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const net of list ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls.join('\n  ');
}

const isMainModule =
  !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const app = createServer();
  app
    .start()
    .then((addr) => {
      console.log(`Vila da Paz server running:\n  ${formatAddresses(addr)}`);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
