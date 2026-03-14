/**
 * NFR-007: Zusätzliche Integrationstests für Coverage ≥ 80 %.
 * Webhook, Profiles (list, PATCH me, trust-status), Projects (applications, status), Marketplace (PATCH, GET :id, complete).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as jose from 'jose';
import { buildApp } from '../src/app.js';
import {
  resetDb,
  createProfile,
  getProfileByUserId,
  setTrustStatus,
  createProject,
} from '../src/db/store.js';

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-min-32-chars-long!!!!!!!!!!';
const ISSUER = 'a11y-hub-identity';
const AUDIENCE = 'a11y-hub';

function createToken(payload: { sub: string; accountType: string }): Promise<string> {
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

describe('Stripe Webhook (NFR coverage)', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('POST /webhooks/stripe ohne STRIPE_WEBHOOK_SECRET → 501', async () => {
    const prev = process.env.STRIPE_WEBHOOK_SECRET;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/webhooks/stripe',
      headers: { 'content-type': 'application/json' },
      payload: {},
    });
    if (prev !== undefined) process.env.STRIPE_WEBHOOK_SECRET = prev;
    expect(res.statusCode).toBe(501);
    expect((res.json() as { error: string }).error).toBe('Not Implemented');
  });

  it('POST /webhooks/stripe ohne Body/Signature → 400', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/webhooks/stripe',
      headers: {},
      payload: undefined,
    });
    expect(res.statusCode).toBe(400);
    expect((res.json() as { message?: string }).message).toMatch(/Missing|body|Signature/i);
  });

  it('POST /webhooks/stripe mit ungültiger Signatur → 400', async () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/webhooks/stripe',
      headers: { 'stripe-signature': 'invalid', 'content-type': 'application/json' },
      payload: JSON.stringify({ type: 'ping' }),
    });
    expect(res.statusCode).toBe(400);
    expect((res.json() as { message?: string }).message).toMatch(/signature|verification/i);
  });
});

describe('Profiles (NFR coverage)', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenExperte: string;
  let tokenAuftraggeber: string;
  const experteId = 'exp-nfr-' + Date.now();
  const auftraggeberId = 'auf-nfr-' + Date.now();
  const now = new Date().toISOString();

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
    tokenExperte = await createToken({ sub: experteId, accountType: 'Experte' });
    tokenAuftraggeber = await createToken({ sub: auftraggeberId, accountType: 'Auftraggeber' });
  });
  afterAll(async () => {
    await app.close();
  });

  it('POST /profiles als Auftraggeber → 403', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      headers: { authorization: `Bearer ${tokenAuftraggeber}`, 'content-type': 'application/json' },
      payload: { experienceLevel: 'Senior' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('POST /profiles — create Experte', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      headers: { authorization: `Bearer ${tokenExperte}`, 'content-type': 'application/json' },
      payload: { experienceLevel: 'Junior' },
    });
    expect(res.statusCode).toBe(201);
    expect((res.json() as { userId: string }).userId).toBe(experteId);
  });

  it('POST /profiles erneut → 409', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      headers: { authorization: `Bearer ${tokenExperte}`, 'content-type': 'application/json' },
      payload: { experienceLevel: 'Senior' },
    });
    expect(res.statusCode).toBe(409);
  });

  it('POST /profiles ohne experienceLevel → 400', async () => {
    const token2 = await createToken({ sub: 'exp2-' + Date.now(), accountType: 'Experte' });
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/profiles',
      headers: { authorization: `Bearer ${token2}`, 'content-type': 'application/json' },
      payload: {},
    });
    expect(res.statusCode).toBe(400);
  });

  it('GET /profiles?trustStatus=Verified', async () => {
    await setTrustStatus(
      (await getProfileByUserId(experteId))!.id,
      'Verified',
      'reviewer',
      now
    );
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/profiles?trustStatus=Verified',
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { profiles: unknown[] };
    expect(Array.isArray(body.profiles)).toBe(true);
  });

  it('GET /profiles?trustStatus=Invalid → 400', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/profiles?trustStatus=Invalid',
    });
    expect(res.statusCode).toBe(400);
  });

  it('PATCH /profiles/me — monetizationTier', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: '/api/v1/profiles/me',
      headers: { authorization: `Bearer ${tokenExperte}`, 'content-type': 'application/json' },
      payload: { monetizationTier: 'Premium' },
    });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { monetizationTier: string }).monetizationTier).toBe('Premium');
  });

  it('PATCH /profiles/:id/trust-status ohne Reviewer-Secret → 403', async () => {
    const profile = await getProfileByUserId(experteId);
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/profiles/${profile!.id}/trust-status`,
      headers: { authorization: `Bearer ${tokenExperte}`, 'content-type': 'application/json' },
      payload: { trustStatus: 'Rejected' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('PATCH /profiles/:id/trust-status mit Reviewer → Rejected', async () => {
    const profile = await getProfileByUserId(experteId);
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/profiles/${profile!.id}/trust-status`,
      headers: {
        'x-reviewer-secret': 'reviewer-123',
        'content-type': 'application/json',
      },
      payload: { trustStatus: 'Rejected' },
    });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { trustStatus: string }).trustStatus).toBe('Rejected');
  });

  it('PATCH /profiles/:id/trust-status ohne trustStatus → 400', async () => {
    const profile = await getProfileByUserId(experteId);
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/profiles/${profile!.id}/trust-status`,
      headers: { 'x-reviewer-secret': 'reviewer-123', 'content-type': 'application/json' },
      payload: {},
    });
    expect(res.statusCode).toBe(400);
  });

  it('GET /profiles/me ohne Profil → 404', async () => {
    const tokenNoProfile = await createToken({ sub: 'no-profile-' + Date.now(), accountType: 'Experte' });
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/profiles/me',
      headers: { authorization: `Bearer ${tokenNoProfile}` },
    });
    expect(res.statusCode).toBe(404);
  });
});

describe('Projects (NFR coverage)', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenAuftraggeber: string;
  let tokenExperte: string;
  const auftraggeberId = 'auf-prj-' + Date.now();
  const experteId = 'exp-prj-' + Date.now();
  let projectId: string;

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
    tokenAuftraggeber = await createToken({ sub: auftraggeberId, accountType: 'Auftraggeber' });
    tokenExperte = await createToken({ sub: experteId, accountType: 'Experte' });
    await createProfile(crypto.randomUUID(), experteId, 'Senior', new Date().toISOString());
    const profile = await getProfileByUserId(experteId);
    await setTrustStatus(profile!.id, 'Verified', 'rev', new Date().toISOString());
    const proj = await createProject(
      crypto.randomUUID(),
      { title: 'Projekt NFR', description: 'Desc', createdBy: auftraggeberId },
      new Date().toISOString()
    );
    projectId = proj.id;
  });
  afterAll(async () => {
    await app.close();
  });

  it('POST /projects ohne title → 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/projects',
      headers: { authorization: `Bearer ${tokenAuftraggeber}`, 'content-type': 'application/json' },
      payload: { description: 'Only desc' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('GET /projects/:id — 404', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/projects/00000000-0000-0000-0000-000000000000',
    });
    expect(res.statusCode).toBe(404);
  });

  it('GET /projects/:id/applications als Auftraggeber', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/projects/${projectId}/applications`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}` },
    });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { applications: unknown[] }).applications).toEqual([]);
  });

  it('POST /projects/:id/applications als Experte', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/projects/${projectId}/applications`,
      headers: { authorization: `Bearer ${tokenExperte}`, 'content-type': 'application/json' },
      payload: { message: 'Bewerbung' },
    });
    expect(res.statusCode).toBe(201);
    const appId = (res.json() as { id: string }).id;
    expect(appId).toBeDefined();
  });

  it('GET /applications/:id als Auftraggeber', async () => {
    const listRes = await app.inject({
      method: 'GET',
      url: `/api/v1/projects/${projectId}/applications`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}` },
    });
    const list = (listRes.json() as { applications: { id: string }[] }).applications;
    expect(list.length).toBeGreaterThan(0);
    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/applications/${list[0].id}`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}` },
    });
    expect(res.statusCode).toBe(200);
  });

  it('PATCH /applications/:id/status → accepted', async () => {
    const listRes = await app.inject({
      method: 'GET',
      url: `/api/v1/projects/${projectId}/applications`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}` },
    });
    const list = (listRes.json() as { applications: { id: string }[] }).applications;
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/applications/${list[0].id}/status`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}`, 'content-type': 'application/json' },
      payload: { status: 'accepted' },
    });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { status: string }).status).toBe('accepted');
  });

  it('PATCH /applications/:id/status ungültig → 400', async () => {
    const listRes = await app.inject({
      method: 'GET',
      url: `/api/v1/projects/${projectId}/applications`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}` },
    });
    const list = (listRes.json() as { applications: { id: string }[] }).applications;
    expect(list.length).toBeGreaterThan(0);
    const res = await app.inject({
      method: 'PATCH',
      url: `/api/v1/applications/${list[0].id}/status`,
      headers: { authorization: `Bearer ${tokenAuftraggeber}`, 'content-type': 'application/json' },
      payload: { status: 'invalid' },
    });
    expect(res.statusCode).toBe(400);
  });
});

describe('Marketplace (NFR coverage)', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenSeller: string;
  let tokenBuyer: string;
  const sellerId = 'seller-nfr-' + Date.now();
  const buyerId = 'buyer-nfr-' + Date.now();
  const now = new Date().toISOString();

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
    tokenSeller = await createToken({ sub: sellerId, accountType: 'Experte' });
    tokenBuyer = await createToken({ sub: buyerId, accountType: 'Experte' });
    await createProfile(crypto.randomUUID(), sellerId, 'Senior', now);
    await createProfile(crypto.randomUUID(), buyerId, 'Junior', now);
    const profile = await getProfileByUserId(sellerId);
    await setTrustStatus(profile!.id, 'Verified', 'rev', now);
  });
  afterAll(async () => {
    await app.close();
  });

  it('GET /products/me', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/products/me',
      headers: { authorization: `Bearer ${tokenSeller}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { products?: unknown[] };
    expect(Array.isArray(body.products)).toBe(true);
  });

  it('POST /products dann PATCH /products/:id', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
      payload: {
        title: 'Patch Test',
        description: 'D',
        productType: 'course',
        priceCents: 1000,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const product = createRes.json() as { id: string };
    const patchRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/products/${product.id}`,
      headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
      payload: { title: 'Updated Title' },
    });
    expect(patchRes.statusCode).toBe(200);
    expect((patchRes.json() as { title: string }).title).toBe('Updated Title');
  });

  it('GET /products/:id als Besitzer (Draft)', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
      payload: { title: 'Draft Only', description: 'D', productType: 'course', priceCents: 0 },
    });
    expect(createRes.statusCode).toBe(201);
    const product = createRes.json() as { id: string; status: string };
    expect(product.status).toBe('draft');
    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/products/${product.id}`,
      headers: { authorization: `Bearer ${tokenSeller}` },
    });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { status: string }).status).toBe('draft');
  });

  it('GET /orders/:id und POST /orders/:id/complete', async () => {
    const listRes = await app.inject({
      method: 'GET',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}` },
    });
    const products = (listRes.json() as { products: { id: string; status: string }[] }).products;
    const published = products.find((p) => p.status === 'published');
    if (!published) {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/v1/products',
        headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
        payload: {
          title: 'For Order',
          description: 'D',
          productType: 'template',
          priceCents: 500,
        },
      });
      const prod = createRes.json() as { id: string };
      await app.inject({
        method: 'POST',
        url: `/api/v1/products/${prod.id}/publish`,
        headers: { authorization: `Bearer ${tokenSeller}` },
      });
      const purchRes = await app.inject({
        method: 'POST',
        url: `/api/v1/products/${prod.id}/purchase`,
        headers: { authorization: `Bearer ${tokenBuyer}` },
      });
      expect(purchRes.statusCode).toBe(201);
      const orderId = (purchRes.json() as { order: { id: string } }).order.id;
      const getRes = await app.inject({
        method: 'GET',
        url: `/api/v1/orders/${orderId}`,
        headers: { authorization: `Bearer ${tokenBuyer}` },
      });
      expect(getRes.statusCode).toBe(200);
      const completeRes = await app.inject({
        method: 'POST',
        url: `/api/v1/orders/${orderId}/complete`,
        headers: { authorization: `Bearer ${tokenBuyer}` },
      });
      expect(completeRes.statusCode).toBe(200);
      expect((completeRes.json() as { status: string }).status).toBe('completed');
      return;
    }
    const purchRes = await app.inject({
      method: 'POST',
      url: `/api/v1/products/${published.id}/purchase`,
      headers: { authorization: `Bearer ${tokenBuyer}` },
    });
    expect(purchRes.statusCode).toBe(201);
    const orderId = (purchRes.json() as { order: { id: string } }).order.id;
    const getRes = await app.inject({
      method: 'GET',
      url: `/api/v1/orders/${orderId}`,
      headers: { authorization: `Bearer ${tokenBuyer}` },
    });
    expect(getRes.statusCode).toBe(200);
    const completeRes = await app.inject({
      method: 'POST',
      url: `/api/v1/orders/${orderId}/complete`,
      headers: { authorization: `Bearer ${tokenBuyer}` },
    });
    expect(completeRes.statusCode).toBe(200);
  });
});
