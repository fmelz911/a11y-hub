/**
 * POST /api/v1/accounts/register — ADR-001.
 * Persistence: SQLite. Passwords: scrypt. Events: emitted after save.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import {
  ACCOUNT_TYPES,
  type RegisterBody,
  type IdentityUserRegisteredEvent,
} from '../types.js';
import { hashPassword } from '../lib/auth.js';
import { createAccount, getAccountByEmail } from '../db/store.js';
import { emitUserRegistered } from '../lib/events.js';

export async function registerRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.post<{ Body: RegisterBody }>('/accounts/register', async (req, reply) => {
    const { email, password, accountType, displayName } = req.body;

    if (!email || !password || !accountType) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'email, password and accountType are required',
      });
    }

    const emailNorm = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNorm)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'Invalid email format',
      });
    }

    if (!ACCOUNT_TYPES.includes(accountType)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: `accountType must be one of: ${ACCOUNT_TYPES.join(', ')}`,
      });
    }

    if (password.length < 8) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'Password must be at least 8 characters',
      });
    }

    const existing = await getAccountByEmail(emailNorm);
    if (existing) {
      return reply.status(400).send({
        error: 'Conflict',
        message: 'Email already registered',
      });
    }

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const passwordHash = await hashPassword(password);

    const account = await createAccount(
      id,
      emailNorm,
      passwordHash,
      accountType,
      createdAt,
      displayName?.trim() || undefined
    );

    await emitUserRegistered({
      userId: id,
      email: emailNorm,
      accountType,
      occurredAt: createdAt,
    });

    return reply.status(201).send(account);
  });
}
