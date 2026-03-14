/**
 * AFO-902, AFO-903, AFO-905: App-Listing (Tech-Vendor), Redaktions-Gate, VPAT-Pflicht.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  createApp,
  getAppById,
  listApps,
  setAppComplianceDocument,
  publishApp,
  setAppPremiumUntil,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';

const COMPLIANCE_DIR = process.env.APP_COMPLIANCE_DIR || 'data/app-compliance';

function ensureComplianceDir(appId: string): string {
  const dir = `${COMPLIANCE_DIR}/${appId}`;
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

export async function appsRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    const isPublicGet = req.method === 'GET' && (path === '/api/v1/apps' || path.match(/^\/api\/v1\/apps\/[^/]+$/));
    if (isPublicGet) return;
    if (path.startsWith('/api/v1/apps')) {
      const token = getBearerToken(req.headers.authorization);
      const payload = token ? await verifyToken(token) : null;
      if (!payload) {
        return reply.status(401).send({ error: 'Unauthorized', message: 'Valid Bearer token required' });
      }
      (req as { user?: { sub: string; accountType: string } }).user = payload;
    }
  });

  app.get<{ Querystring: { published?: string } }>('/apps', async (req, reply) => {
    const publishedOnly = req.query.published === 'true';
    const apps = await listApps(publishedOnly);
    return reply.send({ apps });
  });

  app.get<{ Params: { id: string } }>('/apps/:id', async (req, reply) => {
    const appEntity = await getAppById(req.params.id);
    if (!appEntity) {
      return reply.status(404).send({ error: 'Not Found', message: 'App nicht gefunden' });
    }
    if (appEntity.status !== 'published') {
      const user = (req as { user?: { sub: string } }).user;
      if (!user || appEntity.vendorUserId !== user.sub) {
        return reply.status(404).send({ error: 'Not Found', message: 'App nicht gefunden' });
      }
    }
    return reply.send(appEntity);
  });

  app.post<{ Body: { title: string; description: string } }>('/apps', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'TechVendor') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur Tech-Vendor können Apps anlegen (AFO-901)',
      });
    }
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    if (!title || !description) {
      return reply.status(400).send({ error: 'ValidationError', message: 'title und description erforderlich' });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const appEntity = await createApp(id, title, description, user.sub, now);
    return reply.status(201).send(appEntity);
  });

  app.post<{ Params: { id: string } }>('/apps/:id/compliance', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'TechVendor') {
      return reply.status(403).send({ error: 'Forbidden', message: 'Nur Tech-Vendor' });
    }
    const appEntity = await getAppById(req.params.id);
    if (!appEntity || appEntity.vendorUserId !== user.sub) {
      return reply.status(404).send({ error: 'Not Found', message: 'App nicht gefunden' });
    }
    const data = await req.file();
    if (!data) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'AFO-905: Konformitätserklärung (VPAT/EN 301 549) als Datei erforderlich',
      });
    }
    const buf = await data.toBuffer();
    const dir = ensureComplianceDir(appEntity.id);
    const filePath = `${dir}/compliance`;
    writeFileSync(filePath, buf);
    const now = new Date().toISOString();
    const updated = await setAppComplianceDocument(appEntity.id, filePath, now);
    return reply.send(updated);
  });

  app.post<{ Params: { id: string } }>('/apps/:id/publish', async (req, reply) => {
    if (req.headers['x-editor-secret'] !== process.env.EDITOR_SECRET) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur Redakteure können Apps veröffentlichen (AFO-903)',
      });
    }
    const appEntity = await getAppById(req.params.id);
    if (!appEntity) {
      return reply.status(404).send({ error: 'Not Found', message: 'App nicht gefunden' });
    }
    if (!appEntity.complianceDocumentPath) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'AFO-905: Konformitätserklärung muss vor Veröffentlichung hochgeladen sein',
      });
    }
    const now = new Date().toISOString();
    const published = await publishApp(appEntity.id, now);
    if (!published) {
      return reply.status(400).send({ error: 'Conflict', message: 'App bereits veröffentlicht oder Fehler' });
    }
    return reply.send(published);
  });

  // AFO-904: Premium-Platzierung setzen (intern, von a11y-match nach Stripe-Erfolg)
  app.patch<{ Params: { id: string }; Body: { premiumUntil: string } }>('/apps/:id/premium', async (req, reply) => {
    if (req.headers['x-internal-secret'] !== process.env.INTERNAL_SECRET) {
      return reply.status(403).send({ error: 'Forbidden', message: 'Interner Aufruf erforderlich' });
    }
    const appEntity = await getAppById(req.params.id);
    if (!appEntity) {
      return reply.status(404).send({ error: 'Not Found', message: 'App nicht gefunden' });
    }
    const premiumUntil = typeof req.body?.premiumUntil === 'string' ? req.body.premiumUntil.trim() : '';
    if (!premiumUntil) {
      return reply.status(400).send({ error: 'ValidationError', message: 'premiumUntil (ISO-Datum) erforderlich' });
    }
    const now = new Date().toISOString();
    const updated = await setAppPremiumUntil(appEntity.id, premiumUntil, now);
    return reply.send(updated);
  });
}
