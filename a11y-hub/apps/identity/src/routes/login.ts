/**
 * POST /api/v1/auth/login — returns JWT.
 * ADR-001 extension: Auth for Rockstars/Snacks.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { getAccountByEmail } from '../db/store.js';
import { verifyPassword, createToken } from '../lib/auth.js';

interface LoginBody {
  email: string;
  password: string;
}

export async function loginRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.post<{ Body: LoginBody }>('/auth/login', async (req, reply) => {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'email and password are required',
      });
    }

    const stored = await getAccountByEmail(email.trim().toLowerCase());
    if (!stored) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Invalid email or password',
      });
    }

    const ok = await verifyPassword(password, stored.password_hash);
    if (!ok) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: 'Invalid email or password',
      });
    }

    const token = await createToken({
      sub: stored.id,
      email: stored.email,
      accountType: stored.account_type,
    });

    return reply.status(200).send({
      token,
      expiresIn: process.env.JWT_EXPIRATION || '7d',
      account: {
        id: stored.id,
        email: stored.email,
        accountType: stored.account_type,
        displayName: stored.display_name ?? undefined,
      },
    });
  });
}
