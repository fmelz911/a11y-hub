/**
 * Identity-Integration: Register, Login (ADR-001).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { resetDb } from '../src/db/store.js';
import { buildApp } from '../src/app.js';

describe('Identity API', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/accounts/register — erstellt Account', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/accounts/register',
      headers: { 'content-type': 'application/json' },
      payload: {
        email: 'test@example.com',
        password: 'securepass123',
        accountType: 'Experte',
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.email).toBe('test@example.com');
    expect(body.accountType).toBe('Experte');
    expect(body.id).toBeDefined();
    expect(body.password_hash).toBeUndefined();
  });

  it('POST /api/v1/accounts/register — Validierung: fehlende Felder', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/accounts/register',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'a@b.de' },
    });
    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body.error).toBe('ValidationError');
  });

  it('POST /api/v1/accounts/register — ungültiges E-Mail-Format', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/accounts/register',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'invalid', password: 'longenough', accountType: 'Endnutzer' },
    });
    expect(res.statusCode).toBe(400);
    expect((res.json() as { message?: string }).message).toMatch(/email|format/i);
  });

  it('POST /api/v1/accounts/register — Passwort zu kurz', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/accounts/register',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'short@test.de', password: 'short', accountType: 'Endnutzer' },
    });
    expect(res.statusCode).toBe(400);
    expect((res.json() as { message?: string }).message).toMatch(/8|password/i);
  });

  it('POST /api/v1/auth/login — 400 ohne Body', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: {},
    });
    expect(res.statusCode).toBe(400);
  });

  it('POST /api/v1/accounts/register — Conflict bei doppelter E-Mail', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/accounts/register',
      headers: { 'content-type': 'application/json' },
      payload: {
        email: 'test@example.com',
        password: 'otherpass123',
        accountType: 'Auftraggeber',
      },
    });
    expect(res.statusCode).toBe(400);
    const err = res.json() as { error: string; message?: string };
    expect(['Conflict', 'ValidationError']).toContain(err.error);
    expect(err.message).toMatch(/already|registered/i);
  });

  it('POST /api/v1/auth/login — liefert JWT', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'test@example.com', password: 'securepass123' },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { token: string; account: { email: string } };
    expect(body.token).toBeDefined();
    expect(body.account.email).toBe('test@example.com');
  });

  it('POST /api/v1/auth/login — 401 bei falschem Passwort', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'test@example.com', password: 'wrong' },
    });
    expect(res.statusCode).toBe(401);
  });

  it('POST /api/v1/auth/login — 401 bei unbekannter E-Mail', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'unknown@example.com', password: 'any' },
    });
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/v1/me — 401 ohne Token', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/me' });
    expect(res.statusCode).toBe(401);
    expect((res.json() as { error: string }).error).toBe('Unauthorized');
  });

  it('GET /api/v1/me — 401 mit ungültigem Token', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/me',
      headers: { authorization: 'Bearer invalid-token' },
    });
    expect(res.statusCode).toBe(401);
    expect((res.json() as { error: string }).error).toBe('Unauthorized');
  });

  it('GET /api/v1/me — liefert Userinfo mit gültigem JWT', async () => {
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload: { email: 'test@example.com', password: 'securepass123' },
    });
    expect(loginRes.statusCode).toBe(200);
    const { token } = loginRes.json() as { token: string };

    const meRes = await app.inject({
      method: 'GET',
      url: '/api/v1/me',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(meRes.statusCode).toBe(200);
    const body = meRes.json() as { id: string; email: string; accountType: string; displayName?: string };
    expect(body.id).toBeDefined();
    expect(body.email).toBe('test@example.com');
    expect(body.accountType).toBe('Experte');
    expect(body.displayName).toBeUndefined();
  });

  it('GET /health', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { service: string }).service).toBe('identity');
  });

  it('POST /api/v1/consent — speichert Consent (anonym)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/consent',
      headers: { 'content-type': 'application/json' },
      payload: { necessary: true, preferences: true, statistics: false, marketing: false },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json() as { consentToken?: string; necessary: boolean; statistics: boolean };
    expect(body.necessary).toBe(true);
    expect(body.statistics).toBe(false);
    if (body.consentToken) {
      const getRes = await app.inject({
        method: 'GET',
        url: `/api/v1/consent?consentToken=${body.consentToken}`,
      });
      expect(getRes.statusCode).toBe(200);
      expect((getRes.json() as { necessary: boolean }).necessary).toBe(true);
    }
  });
});
