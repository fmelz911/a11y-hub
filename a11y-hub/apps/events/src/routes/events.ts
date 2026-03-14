/**
 * POST /api/v1/events — Event einreichen (von Identity etc.)
 * GET  /api/v1/events?type=identity.user.registered — Events abrufen (Consumer)
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';

export interface StoredEvent {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  occurredAt: string;
  receivedAt: string;
}

const store: StoredEvent[] = [];
const MAX_EVENTS = 10_000;

export async function eventRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.post<{
    Body: { type: string; payload: Record<string, unknown> };
  }>('/events', async (req, reply) => {
    const { type, payload } = req.body ?? {};
    if (!type || typeof type !== 'string') {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'type is required (string)',
      });
    }
    const occurredAt =
      (payload?.occurredAt as string) || new Date().toISOString();
    const event: StoredEvent = {
      id: crypto.randomUUID(),
      type,
      payload: typeof payload === 'object' && payload ? payload : {},
      occurredAt,
      receivedAt: new Date().toISOString(),
    };
    store.push(event);
    if (store.length > MAX_EVENTS) store.shift();
    const slackUrl = process.env.SLACK_WEBHOOK_URL;
    if (slackUrl && (type === 'Order.Completed' || type === 'Application.Created')) {
      const text =
        type === 'Order.Completed'
          ? `Bestellung abgeschlossen: ${(event.payload as { orderId?: string }).orderId}`
          : `Neue Bewerbung: ${(event.payload as { projectTitle?: string }).projectTitle}`;
      fetch(slackUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      }).catch(() => {});
    }
    return reply.status(202).send({ id: event.id, type: event.type });
  });

  app.get<{ Querystring: { type?: string; limit?: string } }>(
    '/events',
    async (req, reply) => {
      const { type, limit = '100' } = req.query;
      let list = [...store].reverse();
      if (type) list = list.filter((e) => e.type === type);
      const n = Math.min(parseInt(limit, 10) || 100, 500);
      return reply.send({ events: list.slice(0, n) });
    }
  );
}
