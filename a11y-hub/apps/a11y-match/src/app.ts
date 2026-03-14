/**
 * Fastify-App bauen (für Server und Tests).
 */
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { profileRoutes } from './routes/profiles.js';
import { projectRoutes } from './routes/projects.js';
import { marketplaceRoutes } from './routes/marketplace.js';
import { appSponsoringRoutes } from './routes/app-sponsoring.js';
import { stripeWebhookRoutes } from './routes/stripe-webhook.js';

export async function buildApp(opts?: { logger?: boolean }): Promise<FastifyInstance> {
  const app = Fastify({ logger: opts?.logger ?? false });
  await app.register(cors, { origin: true });
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
  await app.register(profileRoutes, { prefix: '/api/v1' });
  await app.register(projectRoutes, { prefix: '/api/v1' });
  await app.register(marketplaceRoutes, { prefix: '/api/v1' });
  await app.register(appSponsoringRoutes, { prefix: '/api/v1' });
  await app.register(stripeWebhookRoutes, { prefix: '/api/v1' });
  app.get('/health', async () => ({ status: 'ok', service: 'a11y-match' }));
  return app;
}
