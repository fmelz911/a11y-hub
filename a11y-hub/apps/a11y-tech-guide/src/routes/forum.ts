/**
 * E5-F1: Öffentliche Foren-Threads — Erstellung und Anzeige, Berechtigungen.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import {
  createForumThread,
  listForumThreads,
  getForumThreadById,
  createForumPost,
  listForumPostsByThread,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';

export async function forumRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    const isForumGet =
      req.method === 'GET' &&
      (path === '/api/v1/forum/threads' || path.match(/^\/api\/v1\/forum\/threads\/[^/]+$/) || path.match(/^\/api\/v1\/forum\/threads\/[^/]+\/posts$/));
    if (isForumGet) return;
    if (path.startsWith('/api/v1/forum')) {
      const token = getBearerToken(req.headers.authorization);
      const payload = token ? await verifyToken(token) : null;
      if (!payload) {
        return reply.status(401).send({ error: 'Unauthorized', message: 'Valid Bearer token required to create threads/posts' });
      }
      (req as { user?: { sub: string } }).user = payload;
    }
  });

  app.get('/forum/threads', async (_req, reply) => {
    const threads = await listForumThreads();
    return reply.send({ threads });
  });

  app.post<{ Body: { title: string } }>('/forum/threads', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return reply.status(400).send({ error: 'ValidationError', message: 'title required' });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const thread = await createForumThread(id, title, user.sub, now);
    return reply.status(201).send(thread);
  });

  app.get<{ Params: { id: string } }>('/forum/threads/:id', async (req, reply) => {
    const thread = await getForumThreadById(req.params.id);
    if (!thread) {
      return reply.status(404).send({ error: 'Not Found', message: 'Thread nicht gefunden' });
    }
    return reply.send(thread);
  });

  app.get<{ Params: { id: string } }>('/forum/threads/:id/posts', async (req, reply) => {
    const thread = await getForumThreadById(req.params.id);
    if (!thread) {
      return reply.status(404).send({ error: 'Not Found', message: 'Thread nicht gefunden' });
    }
    const posts = await listForumPostsByThread(req.params.id);
    return reply.send({ thread, posts });
  });

  app.post<{ Params: { id: string }; Body: { body: string } }>('/forum/threads/:id/posts', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const thread = await getForumThreadById(req.params.id);
    if (!thread) {
      return reply.status(404).send({ error: 'Not Found', message: 'Thread nicht gefunden' });
    }
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    if (!body) {
      return reply.status(400).send({ error: 'ValidationError', message: 'body required' });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const post = await createForumPost(id, req.params.id, user.sub, body, now);
    return reply.status(201).send(post);
  });
}
