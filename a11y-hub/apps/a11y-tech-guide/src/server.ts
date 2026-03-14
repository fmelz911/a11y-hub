/**
 * A11y Tech Guide (Snacks) — Spiele, Foren, App-Listing (AFO-902–905).
 */
import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import { gamesRoutes } from './routes/games.js';
import { spieleUiRoutes } from './routes/spiele-ui.js';
import { forumRoutes } from './routes/forum.js';
import { forenUiRoutes } from './routes/foren-ui.js';
import { appsRoutes } from './routes/apps.js';

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });
await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
await app.register(gamesRoutes, { prefix: '/api/v1' });
await app.register(forumRoutes, { prefix: '/api/v1' });
await app.register(appsRoutes, { prefix: '/api/v1' });
await app.register(spieleUiRoutes);
await app.register(forenUiRoutes);

app.get('/health', async () => ({ status: 'ok', service: 'a11y-tech-guide' }));

const start = async () => {
  const port = Number(process.env.PORT) || 3004;
  await app.listen({ port, host: '127.0.0.1' });
};

start();
