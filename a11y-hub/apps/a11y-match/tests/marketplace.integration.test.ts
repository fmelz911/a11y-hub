/**
 * Marktplatz-Integration (TC-810-1, Produkte, Orders).
 * Nutzt Temp-DB (vitest.config DATABASE_PATH) und Fastify inject.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as jose from 'jose';
import { buildApp } from '../src/app.js';
import {
  resetDb,
  createProfile,
  getProfileByUserId,
  setTrustStatus,
} from '../src/db/store.js';

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-min-32-chars-long!!!!!!!!!!';
const ISSUER = 'a11y-hub-identity';
const AUDIENCE = 'a11y-hub';

async function createTestToken(payload: { sub: string; accountType: string }): Promise<string> {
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

describe('Marktplatz API', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;
  let tokenSeller: string;
  let tokenBuyer: string;
  const sellerId = 'user-seller-' + Date.now();
  const buyerId = 'user-buyer-' + Date.now();
  const now = new Date().toISOString();

  beforeAll(async () => {
    resetDb();
    app = await buildApp();
    tokenSeller = await createTestToken({ sub: sellerId, accountType: 'Experte' });
    tokenBuyer = await createTestToken({ sub: buyerId, accountType: 'Experte' });

    await createProfile(
      crypto.randomUUID(),
      sellerId,
      'Senior',
      now
    );
    await createProfile(
      crypto.randomUUID(),
      buyerId,
      'Junior',
      now
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/products liefert Liste (öffentlich)', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/products' });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(Array.isArray(body.products)).toBe(true);
  });

  it('POST /api/v1/products legt Draft an (Experte mit Profil)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
      payload: {
        title: 'A11y Kurs',
        description: 'Beschreibung',
        productType: 'course',
        priceCents: 19900,
      },
    });
    expect(res.statusCode).toBe(201);
    const product = res.json();
    expect(product.title).toBe('A11y Kurs');
    expect(product.status).toBe('draft');
    expect(product.createdBy).toBe(sellerId);
  });

  it('TC-810-1: POST .../publish ohne Verified → 403', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
      payload: {
        title: 'Blocked Product',
        description: 'Desc',
        productType: 'template',
        priceCents: 9900,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const product = createRes.json();
    const publishRes = await app.inject({
      method: 'POST',
      url: `/api/v1/products/${product.id}/publish`,
      headers: { authorization: `Bearer ${tokenSeller}` },
    });
    expect(publishRes.statusCode).toBe(403);
    const err = publishRes.json();
    expect(err.message).toMatch(/Verified|Monetarisierung/i);
  });

  it('Nach setTrustStatus Verified: POST .../publish → 200', async () => {
    const profile = await getProfileByUserId(sellerId);
    expect(profile).not.toBeNull();
    await setTrustStatus(profile!.id, 'Verified', 'test-reviewer', now);
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}`, 'content-type': 'application/json' },
      payload: {
        title: 'Published Course',
        description: 'Desc',
        productType: 'course',
        priceCents: 29900,
      },
    });
    expect(createRes.statusCode).toBe(201);
    const product = createRes.json();
    const publishRes = await app.inject({
      method: 'POST',
      url: `/api/v1/products/${product.id}/publish`,
      headers: { authorization: `Bearer ${tokenSeller}` },
    });
    expect(publishRes.statusCode).toBe(200);
    expect(publishRes.json().status).toBe('published');
  });

  it('POST .../purchase erstellt Order (Split)', async () => {
    const listRes = await app.inject({
      method: 'GET',
      url: '/api/v1/products',
      headers: { authorization: `Bearer ${tokenSeller}` },
    });
    const products = (listRes.json() as { products: { id: string; status: string }[] }).products;
    const published = products.find((p) => p.status === 'published');
    expect(published).toBeDefined();
    const purchaseRes = await app.inject({
      method: 'POST',
      url: `/api/v1/products/${published!.id}/purchase`,
      headers: { authorization: `Bearer ${tokenBuyer}` },
    });
    expect(purchaseRes.statusCode).toBe(201);
    const body = purchaseRes.json() as { order: { id: string; buyerUserId: string; platformFeeCents: number; sellerAmountCents: number } };
    expect(body.order.buyerUserId).toBe(buyerId);
    expect(body.order.platformFeeCents).toBeGreaterThan(0);
    expect(body.order.sellerAmountCents).toBeGreaterThan(0);
  });

  it('GET /api/v1/orders/me liefert Bestellungen', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/orders/me',
      headers: { authorization: `Bearer ${tokenBuyer}` },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { orders: unknown[] };
    expect(Array.isArray(body.orders)).toBe(true);
    expect(body.orders.length).toBeGreaterThan(0);
  });
});
