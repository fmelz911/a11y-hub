/**
 * AFO-904: Premium-Platzierung für App (Stripe-Checkout, Wiederverwendung AFO-704).
 * Nur Tech-Vendor; nach Zahlung wird Tech Guide benachrichtigt (premium_until).
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import {
  getAppSponsoringProduct,
  createOrder,
  updateOrderStripePaymentIntent,
  getOrderById,
  getProductById,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';
import { createPaymentIntent } from '../lib/stripe.js';

export async function appSponsoringRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    if (!path.startsWith('/api/v1/app-sponsoring')) return;
    const token = getBearerToken(req.headers.authorization);
    const payload = token ? await verifyToken(token) : null;
    if (!payload) {
      return reply.status(401).send({ error: 'Unauthorized', message: 'Valid Bearer token required' });
    }
    (req as { user?: { sub: string; accountType: string } }).user = payload;
  });

  app.post<{ Body: { appId: string } }>('/app-sponsoring/purchase', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'TechVendor') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur Tech-Vendor können Premium-Platzierung buchen (AFO-901)',
      });
    }
    const appId = typeof req.body?.appId === 'string' ? req.body.appId.trim() : '';
    if (!appId) {
      return reply.status(400).send({ error: 'ValidationError', message: 'appId erforderlich' });
    }
    const product = await getAppSponsoringProduct();
    if (!product || product.status !== 'published') {
      return reply.status(503).send({
        error: 'Service Unavailable',
        message: 'Premium-Platzierung derzeit nicht buchbar',
      });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const order = await createOrder(id, product.id, user.sub, product, now, null, appId);
    const pi = await createPaymentIntent(order.id, product.priceCents, 'eur');
    if (pi.ok) {
      await updateOrderStripePaymentIntent(order.id, pi.paymentIntentId, now);
      return reply.status(201).send({
        order: { ...order, appId, stripePaymentIntentId: pi.paymentIntentId },
        clientSecret: pi.clientSecret,
        message: 'Stripe Checkout: clientSecret zur Zahlungsbestätigung nutzen.',
      });
    }
    return reply.status(201).send({
      order: { ...order, appId },
      message: 'Bestellung angelegt. Für Zahlung Stripe konfigurieren.',
    });
  });
}
