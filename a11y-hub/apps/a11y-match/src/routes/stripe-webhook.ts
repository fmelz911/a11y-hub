/**
 * Stripe Webhook (AFO-704) — Signaturprüfung, payment_intent.succeeded → completeOrder.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { Readable } from 'node:stream';
import { completeOrder, getOrderById, getProductById } from '../db/store.js';

export async function stripeWebhookRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  // Raw-Body für Signaturprüfung: preParsing nur für Webhook-Pfad
  app.addHook('preParsing', async function (request, _reply, payload) {
    if (!request.url?.includes('/webhooks/stripe')) return payload;
    const chunks: Buffer[] = [];
    for await (const chunk of payload) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    const raw = Buffer.concat(chunks).toString('utf8');
    (request as { rawBody?: string }).rawBody = raw;
    return Readable.from([raw]);
  });

  app.post('/webhooks/stripe', async (req, reply) => {
    const rawBody = (req as { rawBody?: string }).rawBody;
    const signature = req.headers['stripe-signature'];
    const secret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!secret || !secret.startsWith('whsec_')) {
      return reply.status(501).send({
        error: 'Not Implemented',
        message: 'STRIPE_WEBHOOK_SECRET not configured',
      });
    }
    if (!rawBody || typeof signature !== 'string') {
      return reply.status(400).send({
        error: 'Bad Request',
        message: 'Missing body or Stripe-Signature header',
      });
    }

    let event: { type: string; data?: { object?: { metadata?: { orderId?: string } } } };
    try {
      const { default: Stripe } = await import('stripe');
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '');
      event = stripe.webhooks.constructEvent(rawBody, signature, secret) as typeof event;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return reply.status(400).send({
        error: 'Bad Request',
        message: 'Webhook signature verification failed',
        detail: msg,
      });
    }

    if (event.type === 'payment_intent.succeeded') {
      const orderId = event.data?.object?.metadata?.orderId;
      if (!orderId) {
        return reply.status(200).send({ received: true, warning: 'No orderId in metadata' });
      }
      const order = await getOrderById(orderId);
      if (!order || order.status !== 'pending') {
        return reply.status(200).send({ received: true, warning: 'Order not found or already completed' });
      }
      const now = new Date().toISOString();
      const completed = await completeOrder(orderId, now);
      const eventsUrl = process.env.EVENTS_URL;
      if (eventsUrl && completed) {
        fetch(`${eventsUrl.replace(/\/$/, '')}/api/v1/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'Order.Completed',
            payload: {
              orderId: completed.id,
              productId: completed.productId,
              buyerUserId: completed.buyerUserId,
              amountCents: completed.amountCents,
              completedAt: now,
            },
          }),
        }).catch(() => {});
      }
      if (completed?.appId) {
        const product = await getProductById(completed.productId);
        if (product?.productType === 'AppSponsoring') {
          const base = process.env.TECH_GUIDE_URL;
          const secret = process.env.TECH_GUIDE_INTERNAL_SECRET;
          if (base && secret) {
            const d = new Date();
            d.setDate(d.getDate() + 30);
            const premiumUntil = d.toISOString().slice(0, 10);
            fetch(`${base.replace(/\/$/, '')}/api/v1/apps/${completed.appId}/premium`, {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                'X-Internal-Secret': secret,
              },
              body: JSON.stringify({ premiumUntil: premiumUntil + 'T23:59:59.999Z' }),
            }).catch(() => {});
          }
        }
      }
      return reply.status(200).send({ received: true, orderId, completed: true });
    }

    return reply.status(200).send({ received: true });
  });
}
