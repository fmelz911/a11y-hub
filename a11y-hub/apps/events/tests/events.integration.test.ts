/**
 * Event-Broker Integration (POST/GET events).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../src/app.js';

describe('Events API', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { service: string }).service).toBe('events');
  });

  it('POST /api/v1/events — 400 ohne type', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: { 'content-type': 'application/json' },
      payload: { payload: {} },
    });
    expect(res.statusCode).toBe(400);
    expect((res.json() as { error: string }).error).toBe('ValidationError');
  });

  it('POST /api/v1/events — 202 mit type', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/events',
      headers: { 'content-type': 'application/json' },
      payload: { type: 'identity.user.registered', payload: { userId: 'u1', email: 'a@b.de' } },
    });
    expect(res.statusCode).toBe(202);
    const body = res.json() as { id: string; type: string };
    expect(body.id).toBeDefined();
    expect(body.type).toBe('identity.user.registered');
  });

  it('GET /api/v1/events — Liste', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/v1/events' });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { events: unknown[] };
    expect(Array.isArray(body.events)).toBe(true);
    expect(body.events.length).toBeGreaterThan(0);
  });

  it('GET /api/v1/events?type=identity.user.registered', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/events?type=identity.user.registered',
    });
    expect(res.statusCode).toBe(200);
    const body = res.json() as { events: { type: string }[] };
    expect(body.events.every((e) => e.type === 'identity.user.registered')).toBe(true);
  });
});
