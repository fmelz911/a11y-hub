/**
 * Trust Center & Profile API (Rockstars).
 * AFO-801, AFO-803, AFO-805, AFO-808, TC-810-1.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { writeFileSync, readFileSync, mkdirSync, unlinkSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { encryptBuffer, decryptBuffer } from '../lib/verification-storage.js';
import {
  createProfile,
  getProfileByUserId,
  getProfileById,
  listProfiles,
  setVerificationDocument,
  setTrustStatus,
  insertTrustStatusAudit,
  updateProfileTier,
  countApplicationsThisMonthForUser,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';
import { APPLICATIONS_PER_MONTH } from '../lib/tier-limits.js';
import { EXPERIENCE_LEVELS, TRUST_STATUSES, MONETIZATION_TIERS } from '../types.js';
import type { MonetizationTier } from '../types.js';
import type { ExperienceLevel, TrustStatus } from '../types.js';

const UPLOAD_DIR = process.env.VERIFICATION_UPLOAD_DIR || 'data/verification-docs';

/** AFO-811: Nur PDF, JPG, PNG (digital oder Scan). */
const ALLOWED_MIMETYPES = ['application/pdf', 'image/jpeg', 'image/png'];

function ensureUploadDir(profileId: string): string {
  const dir = `${UPLOAD_DIR}/${profileId}`;
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

function deleteVerificationDocument(profileId: string): void {
  const path = `${UPLOAD_DIR}/${profileId}/document`;
  if (existsSync(path)) {
    unlinkSync(path);
  }
}

export async function profileRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  // Auth: Reviewer für PATCH trust-status; JWT für meine Profile-Routen
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    if (req.method === 'PATCH' && path.includes('/trust-status')) {
      if (req.headers['x-reviewer-secret'] !== process.env.REVIEWER_SECRET) {
        return reply.status(403).send({ error: 'Forbidden', message: 'Reviewer secret required' });
      }
      return;
    }
    // GET /profiles (list) ohne Auth; alle anderen /profiles mit JWT
    if (path === '/api/v1/profiles' && req.method === 'GET') return;
    if (path.startsWith('/api/v1/profiles')) {
      const token = getBearerToken(req.headers.authorization);
      const payload = token ? await verifyToken(token) : null;
      if (!payload) {
        return reply.status(401).send({ error: 'Unauthorized', message: 'Valid Bearer token required' });
      }
      (req as { user?: { sub: string; email: string; accountType: string } }).user = payload;
    }
  });

  // POST /api/v1/profiles — create profile (Experte only), AFO-801
  app.post<{ Body: { experienceLevel: string } }>('/profiles', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'Experte') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Only Experte accounts can create a profile',
      });
    }
    const existing = await getProfileByUserId(user.sub);
    if (existing) {
      return reply.status(409).send({ error: 'Conflict', message: 'Profile already exists' });
    }
    const { experienceLevel } = req.body ?? {};
    if (!experienceLevel || !EXPERIENCE_LEVELS.includes(experienceLevel as ExperienceLevel)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: `experienceLevel required: one of ${EXPERIENCE_LEVELS.join(', ')}`,
      });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const profile = await createProfile(id, user.sub, experienceLevel as ExperienceLevel, now);
    return reply.status(201).send(profile);
  });

  // GET /api/v1/profiles/me
  app.get('/profiles/me', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const profile = await getProfileByUserId(user.sub);
    if (!profile) {
      return reply.status(404).send({ error: 'Not Found', message: 'Profile not found. Create one with POST /profiles.' });
    }
    return reply.send(profile);
  });

  // PATCH /api/v1/profiles/me — z. B. monetizationTier (Free/Premium)
  app.patch<{ Body: { monetizationTier?: string } }>('/profiles/me', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const profile = await getProfileByUserId(user.sub);
    if (!profile) {
      return reply.status(404).send({ error: 'Not Found', message: 'Profile not found' });
    }
    const { monetizationTier } = req.body ?? {};
    if (monetizationTier && MONETIZATION_TIERS.includes(monetizationTier as MonetizationTier)) {
      const updated = await updateProfileTier(user.sub, monetizationTier as MonetizationTier);
      return reply.send(updated);
    }
    return reply.send(profile);
  });

  // GET /api/v1/profiles/me/can-monetize — TC-810-1
  app.get('/profiles/me/can-monetize', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const profile = await getProfileByUserId(user.sub);
    const canMonetize = profile?.trustStatus === 'Verified';
    return reply.send({ canMonetize: !!canMonetize, trustStatus: profile?.trustStatus ?? null });
  });

  // GET /api/v1/profiles/me/application-stats — Bewerbungen diesen Monat (X von Y) für Projektbörse UX
  app.get('/profiles/me/application-stats', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const profile = await getProfileByUserId(user.sub);
    if (!profile) {
      return reply.status(404).send({ error: 'Not Found', message: 'Profile not found' });
    }
    const tier = (profile.monetizationTier as MonetizationTier) || 'Free';
    const limit = APPLICATIONS_PER_MONTH[tier];
    const used = await countApplicationsThisMonthForUser(user.sub);
    return reply.send({ used, limit });
  });

  // GET /api/v1/profiles?trustStatus=Verified — AFO-808 (Projektbörse filter)
  app.get<{ Querystring: { trustStatus?: string } }>('/profiles', async (req, reply) => {
    const { trustStatus } = req.query;
    if (trustStatus && !TRUST_STATUSES.includes(trustStatus as TrustStatus)) {
      return reply.status(400).send({ error: 'ValidationError', message: 'trustStatus must be Pending, Verified, or Rejected' });
    }
    const list = await listProfiles(trustStatus as TrustStatus | undefined);
    return reply.send({ profiles: list });
  });

  // POST /api/v1/profiles/me/verification — upload document (AFO-803, AFO-805, AFO-811, NFR-012)
  app.post('/profiles/me/verification', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const profile = await getProfileByUserId(user.sub);
    if (!profile) {
      return reply.status(404).send({ error: 'Not Found', message: 'Profile not found' });
    }
    const data = await req.file();
    if (!data) {
      return reply.status(400).send({ error: 'ValidationError', message: 'File required (multipart)' });
    }
    const mimetype = (data.mimetype || '').toLowerCase();
    if (!ALLOWED_MIMETYPES.includes(mimetype)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'AFO-811: Nur PDF, JPG oder PNG erlaubt (digital oder Scan).',
      });
    }
    let buf = await data.toBuffer();
    buf = encryptBuffer(buf);
    const dir = ensureUploadDir(profile.id);
    const filePath = `${dir}/document`;
    writeFileSync(filePath, buf);
    const now = new Date().toISOString();
    await setVerificationDocument(profile.userId, filePath, now);
    const updated = await getProfileByUserId(user.sub);
    return reply.status(200).send(updated);
  });

  // GET /api/v1/profiles/:id/verification-document — Reviewer: Dokument abrufen (entschlüsselt)
  app.get<{ Params: { id: string } }>('/profiles/:id/verification-document', async (req, reply) => {
    if (req.headers['x-reviewer-secret'] !== process.env.REVIEWER_SECRET) {
      return reply.status(403).send({ error: 'Forbidden', message: 'Reviewer secret required' });
    }
    const profile = await getProfileById(req.params.id);
    if (!profile?.verificationDocumentPath) {
      return reply.status(404).send({ error: 'Not Found', message: 'Kein Verifizierungsdokument' });
    }
    if (!existsSync(profile.verificationDocumentPath)) {
      return reply.status(404).send({ error: 'Not Found', message: 'Datei nicht mehr vorhanden' });
    }
    let buf = readFileSync(profile.verificationDocumentPath);
    buf = Buffer.from(decryptBuffer(buf));
    const ext = profile.verificationDocumentPath.endsWith('.pdf') ? 'pdf' : 'bin';
    return reply
      .header('Content-Disposition', `attachment; filename="verification-${profile.id}.${ext}"`)
      .type(ext === 'pdf' ? 'application/pdf' : 'application/octet-stream')
      .send(buf);
  });

  // PATCH /api/v1/profiles/:id/trust-status — reviewer: Verified | Rejected (AFO-805, TTL Deletion)
  app.patch<{
    Params: { id: string };
    Body: { trustStatus: string };
  }>('/profiles/:id/trust-status', async (req, reply) => {
    const { id } = req.params;
    const { trustStatus } = req.body ?? {};
    if (!trustStatus || !TRUST_STATUSES.includes(trustStatus as TrustStatus)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'trustStatus required: Verified or Rejected',
      });
    }
    const profile = await getProfileById(id);
    if (!profile) {
      return reply.status(404).send({ error: 'Not Found', message: 'Profile not found' });
    }
    if (trustStatus === 'Verified' && !profile.verificationDocumentPath) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'Cannot verify without uploaded document (AFO-803)',
      });
    }
    if (trustStatus === 'Rejected') {
      deleteVerificationDocument(id);
    }
    const now = new Date().toISOString();
    const reviewer = (req.headers['x-reviewer-id'] as string) || 'system';
    await insertTrustStatusAudit(id, profile.trustStatus, trustStatus, reviewer, now);
    const updated = await setTrustStatus(id, trustStatus as TrustStatus, reviewer, now);
    return reply.send(updated);
  });
}
