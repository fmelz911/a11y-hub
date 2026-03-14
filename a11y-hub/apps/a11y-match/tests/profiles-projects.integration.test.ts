/**
 * Profile & Projektbörse Integration (Trust Center, AFO-201).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as jose from 'jose';
import { buildApp } from '../src/app.js';
import { resetDb, createProfile } from '../src/db/store.js';

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-min-32-chars-long!!!!!!!!!!';
const ISSUER = 'a11y-hub-identity';
const AUDIENCE = 'a11y-hub';

function createTestToken(payload: { sub: string; accountType: string }): Promise<string> {
  const secret = new TextEncoder().encode(JWT_SECRET);
  return new jose.SignJWT({
    sub: payload.sub,
    accountType: payload.accountType,
    email: `${payload.sub}@test.example`,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime('1h')
    .sign(secret);
}

describe('Profiles API', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenExperte: string;
  const experteId = 'user-exp-' + Date.now();
  const now = new Date().toISOString();

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
    tokenExperte = await createTestToken({ sub: experteId, accountType: 'Experte' });
    await createProfile(crypto.randomUUID(), experteId, 'Senior', now);
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/profiles/me liefert eigenes Profil', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/profiles/me',
      headers: { authorization: `Bearer ${tokenExperte}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { userId: string; trustStatus: string };
    expect(body.userId).toBe(experteId);
    expect(body.trustStatus).toBeDefined();
  });

  it('GET /api/v1/profiles/me/can-monetize (TC-810-1)', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/profiles/me/can-monetize',
      headers: { authorization: `Bearer ${tokenExperte}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { canMonetize: boolean; trustStatus: string };
    expect(typeof body.canMonetize).toBe('boolean');
    expect(body.trustStatus).toBeDefined();
  });

  it('GET /api/v1/profiles/me ohne Token → 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/profiles/me' });
    expect(res.statusCode).toBe(401);
  });
});

describe('Projects API', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenAuftraggeber: string;
  const auftraggeberId = 'user-auf-' + Date.now();

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
    tokenAuftraggeber = await createTestToken({ sub: auftraggeberId, accountType: 'Auftraggeber' });
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/projects — Liste (öffentlich)', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/projects' });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { projects: unknown[] };
    expect(Array.isArray(body.projects)).toBe(true);
  });

  it('POST /api/v1/projects — Auftraggeber legt Projekt an', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/projects',
      headers: {
        authorization: `Bearer ${tokenAuftraggeber}`,
        'content-type': 'application/json',
      },
      payload: {
        title: 'A11y-Audit gesucht',
        description: 'Wir brauchen einen Audit für unsere App',
        budgetMin: 2000,
        budgetMax: 5000,
      },
    });
    expect(res.statusCode).toBe(201);
    const body = res.json() as { title: string; createdBy: string };
    expect(body.title).toBe('A11y-Audit gesucht');
    expect(body.createdBy).toBe(auftraggeberId);
  });

  it('POST /api/v1/projects als Experte → 403', async () => {
    const tokenExperte = await createTestToken({ sub: 'exp-2', accountType: 'Experte' });
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/projects',
      headers: {
        authorization: `Bearer ${tokenExperte}`,
        'content-type': 'application/json',
      },
      payload: { title: 'T', description: 'D' },
    });
    expect(res.statusCode).toBe(403);
  });
});
