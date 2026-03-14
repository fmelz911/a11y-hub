/**
 * Event-Broker App (für Server und Tests).
 */
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { eventRoutes } from './routes/events.js';

export async function buildApp(opts?: { logger?: boolean }): Promise<FastifyInstance> {
  const app = Fastify({ logger: opts?.logger ?? false });
  await app.register(cors, { origin: true });
  await app.register(eventRoutes, { prefix: '/api/v1' });
  app.get('/health', async () => ({ status: 'ok', service: 'events' }));
  return app;
}
