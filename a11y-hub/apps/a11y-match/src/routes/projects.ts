/**
 * Projektbörse (Rockstars): AFO-201, AFO-203, AFO-204, AFO-401.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import {
  createProject,
  getProjectById,
  listProjects,
  createApplication,
  getApplicationsByProjectId,
  getApplicationById,
  updateApplicationStatus,
  hasApplication,
  getProfileByUserId,
  countApplicationsThisMonthForUser,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';
import { APPLICATIONS_PER_MONTH } from '../lib/tier-limits.js';

const BROKER_FEE_PERCENT = 10; // AFO-401: z. B. 10 % der Projekt-Summe

export async function projectRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    const isPublicGet = req.method === 'GET' && (
      path === '/api/v1/projects' ||
      (path.match(/^\/api\/v1\/projects\/[^/]+$/) && !path.includes('/applications'))
    );
    if (isPublicGet) return; // Liste + Projekt-Detail öffentlich
    if (path.startsWith('/api/v1/projects') || path.startsWith('/api/v1/applications')) {
      const token = getBearerToken(req.headers.authorization);
      const payload = token ? await verifyToken(token) : null;
      if (!payload) {
        return reply.status(401).send({ error: 'Unauthorized', message: 'Valid Bearer token required' });
      }
      (req as { user?: { sub: string; accountType: string } }).user = payload;
    }
  });

  // GET /api/v1/projects — Liste (optional: createdBy, status=open)
  app.get<{ Querystring: { createdBy?: string; status?: string } }>(
    '/projects',
    async (req, reply) => {
      const { createdBy, status } = req.query;
      const list = await listProjects({
        createdBy,
        status: status as 'open' | 'closed' | 'assigned' | undefined,
      });
      return reply.send({ projects: list });
    }
  );

  // GET /api/v1/projects/:id
  app.get<{ Params: { id: string } }>('/projects/:id', async (req, reply) => {
    const project = await getProjectById(req.params.id);
    if (!project) {
      return reply.status(404).send({ error: 'Not Found', message: 'Projekt nicht gefunden' });
    }
    return reply.send(project);
  });

  // POST /api/v1/projects — AFO-201: Auftraggeber erstellt Ausschreibung
  app.post<{
    Body: {
      title: string;
      description: string;
      budgetMin?: number;
      budgetMax?: number;
      deadline?: string;
    };
  }>('/projects', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'Auftraggeber') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur Auftraggeber können Projekte ausschreiben',
      });
    }
    const body = req.body ?? {};
    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return reply.status(400).send({ error: 'ValidationError', message: 'title erforderlich' });
    }
    if (!body.description || typeof body.description !== 'string') {
      return reply.status(400).send({ error: 'ValidationError', message: 'description erforderlich' });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const project = await createProject(
      id,
      {
        title: body.title.trim(),
        description: body.description.trim(),
        createdBy: user.sub,
        budgetMin: body.budgetMin,
        budgetMax: body.budgetMax,
        deadline: body.deadline ?? undefined,
      },
      now
    );
    return reply.status(201).send(project);
  });

  // GET /api/v1/projects/:id/applications — Bewerbungen (nur Projekt-Inhaber oder Experte eigene)
  app.get<{ Params: { id: string } }>('/projects/:id/applications', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const project = await getProjectById(req.params.id);
    if (!project) {
      return reply.status(404).send({ error: 'Not Found', message: 'Projekt nicht gefunden' });
    }
    const isOwner = project.createdBy === user.sub;
    const list = await getApplicationsByProjectId(req.params.id);
    if (!isOwner) {
      const filtered = list.filter((a) => a.applicantUserId === user.sub);
      return reply.send({ applications: filtered });
    }
    return reply.send({ applications: list });
  });

  // POST /api/v1/projects/:id/applications — AFO-203: Experte bewirbt sich; AFO-204: Tier-Limit; AFO-808: nur Verified
  app.post<{
    Params: { id: string };
    Body: { message?: string };
  }>('/projects/:id/applications', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'Experte') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur Experten können sich bewerben',
      });
    }
    const profile = await getProfileByUserId(user.sub);
    if (!profile) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Profil erforderlich (POST /profiles)',
      });
    }
    if (profile.trustStatus !== 'Verified') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur verifizierte Experten können sich bewerben (AFO-808)',
      });
    }
    const project = await getProjectById(req.params.id);
    if (!project) {
      return reply.status(404).send({ error: 'Not Found', message: 'Projekt nicht gefunden' });
    }
    if (project.status !== 'open') {
      return reply.status(400).send({
        error: 'Conflict',
        message: 'Projekt nimmt keine Bewerbungen mehr an',
      });
    }
    const already = await hasApplication(project.id, user.sub);
    if (already) {
      return reply.status(409).send({
        error: 'Conflict',
        message: 'Bereits beworben',
      });
    }
    const count = await countApplicationsThisMonthForUser(user.sub);
    const limit = APPLICATIONS_PER_MONTH[profile.monetizationTier];
    if (count >= limit) {
      return reply.status(429).send({
        error: 'TooManyRequests',
        message: `Monatslimit erreicht (${limit} Bewerbungen für Tier ${profile.monetizationTier}). Upgrade auf Premium für mehr.`,
      });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : null;
    const application = await createApplication(
      id,
      project.id,
      user.sub,
      message,
      now
    );
    const eventsUrl = process.env.EVENTS_URL;
    if (eventsUrl) {
      fetch(`${eventsUrl.replace(/\/$/, '')}/api/v1/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'Application.Created',
          payload: {
            applicationId: application.id,
            projectId: project.id,
            projectTitle: project.title,
            applicantUserId: user.sub,
            createdAt: now,
          },
        }),
      }).catch(() => {});
    }
    return reply.status(201).send(application);
  });

  // GET /api/v1/applications/:id — Detail (Auftraggeber oder eigener Antragsteller)
  app.get<{ Params: { id: string } }>('/applications/:id', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const application = await getApplicationById(req.params.id);
    if (!application) {
      return reply.status(404).send({ error: 'Not Found', message: 'Bewerbung nicht gefunden' });
    }
    const project = await getProjectById(application.projectId);
    if (!project) return reply.status(404).send({ error: 'Not Found' });
    const isOwner = project.createdBy === user.sub;
    const isApplicant = application.applicantUserId === user.sub;
    if (!isOwner && !isApplicant) {
      return reply.status(403).send({ error: 'Forbidden' });
    }
    return reply.send(application);
  });

  // PATCH /api/v1/applications/:id/status — Auftraggeber nimmt an/lehnt ab; AFO-401 Maklergebühr
  app.patch<{
    Params: { id: string };
    Body: { status: 'accepted' | 'rejected' };
  }>('/applications/:id/status', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const application = await getApplicationById(req.params.id);
    if (!application) {
      return reply.status(404).send({ error: 'Not Found', message: 'Bewerbung nicht gefunden' });
    }
    const project = await getProjectById(application.projectId);
    if (!project || project.createdBy !== user.sub) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur der Auftraggeber des Projekts kann Bewerbungen annehmen/ablehnen',
      });
    }
    const { status } = req.body ?? {};
    if (!status || !['accepted', 'rejected'].includes(status)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'status muss accepted oder rejected sein',
      });
    }
    const now = new Date().toISOString();
    let brokerFeeAmount: number | null = null;
    if (status === 'accepted') {
      const budget = project.budgetMax ?? project.budgetMin ?? 0;
      brokerFeeAmount = budget > 0 ? Math.round((budget * BROKER_FEE_PERCENT) / 100 * 100) / 100 : 0;
    }
    const updated = await updateApplicationStatus(
      application.id,
      status,
      brokerFeeAmount,
      now
    );
    if (status === 'accepted' && project.status === 'open') {
      const { setProjectStatus } = await import('../db/store.js');
      await setProjectStatus(project.id, 'assigned', now);
    }
    return reply.send(updated);
  });
}
