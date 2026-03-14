/**
 * Cookie/Consent API (DSGVO E1-F3) — Badfellas.
 * Keine Third-Party-Tracker ohne Consent; Erfassung speichern.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { saveConsent, getConsentByUserId, getConsentByToken } from '../db/store.js';
import { getBearerToken, verifyToken } from '../lib/auth.js';

export async function consentRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  // GET /api/v1/consent — aktueller Stand (per consentToken query oder JWT)
  app.get<{ Querystring: { consentToken?: string } }>('/consent', async (req, reply) => {
    const { consentToken } = req.query;
    const authHeader = req.headers.authorization;
    const token = getBearerToken(authHeader);
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        const byUser = await getConsentByUserId(payload.sub);
        if (byUser) return reply.send(byUser);
      }
    }
    if (consentToken && consentToken.trim()) {
      const byToken = await getConsentByToken(consentToken.trim());
      if (byToken) return reply.send(byToken);
    }
    return reply.status(404).send({
      error: 'Not Found',
      message: 'Kein Consent gefunden. Nutze POST /consent um Consent zu speichern.',
    });
  });

  // POST /api/v1/consent — Consent speichern (anonym per Token oder mit JWT verknüpft)
  app.post<{
    Body: {
      consentToken?: string;
      necessary?: boolean;
      preferences?: boolean;
      statistics?: boolean;
      marketing?: boolean;
    };
  }>('/consent', async (req, reply) => {
    const body = req.body ?? {};
    const necessary = body.necessary !== false;
    const preferences = Boolean(body.preferences);
    const statistics = Boolean(body.statistics);
    const marketing = Boolean(body.marketing);
    const consentToken = typeof body.consentToken === 'string' && body.consentToken.trim()
      ? body.consentToken.trim()
      : undefined;

    let userId: string | undefined;
    const authHeader = req.headers.authorization;
    const token = getBearerToken(authHeader);
    if (token) {
      const payload = await verifyToken(token);
      if (payload) userId = payload.sub;
    }

    if (!consentToken && !userId) {
      const newToken = crypto.randomUUID();
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const record = await saveConsent(
        id,
        { necessary, preferences, statistics, marketing },
        now,
        { consentToken: newToken }
      );
      return reply.status(201).send({
        ...record,
        consentToken: newToken,
        message: 'Consent gespeichert. Cookie mit consentToken setzen für spätere Abfrage.',
      });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const record = await saveConsent(
      id,
      { necessary, preferences, statistics, marketing },
      now,
      { userId, consentToken }
    );
    return reply.status(201).send(record);
  });
}
