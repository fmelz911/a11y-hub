/**
 * GET /api/v1/me — aktueller Nutzer (Userinfo aus JWT).
 * Enabler für alle Apps/Frontends („Eingeloggt als …“).
 * Team Badfellas.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { getAccountById } from '../db/store.js';
import { getBearerToken, verifyToken } from '../lib/auth.js';

export async function meRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.get('/me', async (req, reply) => {
    const token = getBearerToken(req.headers.authorization);
    if (!token) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Missing or invalid Authorization header (Bearer token required)',
      });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      });
    }

    const account = await getAccountById(payload.sub);
    if (!account) {
      return reply.status(404).send({
        error: 'Not Found',
        message: 'Account not found',
      });
    }

    return reply.status(200).send({
      id: account.id,
      email: account.email,
      accountType: account.accountType,
      displayName: account.displayName ?? undefined,
    });
  });
}
