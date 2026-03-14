/**
 * Identity Fastify-App (für Server und Tests).
 */
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { registerRoutes } from './routes/register.js';
import { loginRoutes } from './routes/login.js';
import { consentRoutes } from './routes/consent.js';
import { meRoutes } from './routes/me.js';

export async function buildApp(opts?: { logger?: boolean }): Promise<FastifyInstance> {
  const app = Fastify({ logger: opts?.logger ?? false });
  await app.register(cors, { origin: true });
  await app.register(registerRoutes, { prefix: '/api/v1' });
  await app.register(loginRoutes, { prefix: '/api/v1' });
  await app.register(meRoutes, { prefix: '/api/v1' });
  await app.register(consentRoutes, { prefix: '/api/v1' });
  app.get('/health', async () => ({ status: 'ok', service: 'identity' }));
  return app;
}
