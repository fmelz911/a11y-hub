/**
 * Marktplatz (Rockstars): AFO-701, AFO-704, AFO-810 / TC-810-1.
 * Digitale Güter (Kurse, Templates), Verkaufsblockade für nicht Verified, Split-Payment.
 */
import type { FastifyInstance, FastifyPluginOptions } from 'fastify';
import {
  createProduct,
  getProductById,
  listProducts,
  publishProduct,
  updateProduct,
  createOrder,
  getOrderById,
  listOrdersForUser,
  getProfileByUserId,
  updateOrderStripePaymentIntent,
  completeOrder,
} from '../db/store.js';
import { verifyToken, getBearerToken } from '../lib/auth.js';
import { createPaymentIntent } from '../lib/stripe.js';
import { PRODUCT_TYPES } from '../types.js';
import type { ProductType } from '../types.js';

export async function marketplaceRoutes(
  app: FastifyInstance,
  _opts: FastifyPluginOptions
) {
  app.addHook('preHandler', async (req, reply) => {
    const path = (req as { url?: string }).url?.split('?')[0] || '';
    const isPublicGetProducts =
      req.method === 'GET' &&
      (path === '/api/v1/products' || (path.match(/^\/api\/v1\/products\/[^/]+$/) && path !== '/api/v1/products/me'));
    if (isPublicGetProducts) return;
    if (
      path.startsWith('/api/v1/products') ||
      path.startsWith('/api/v1/orders')
    ) {
      const token = getBearerToken(req.headers.authorization);
      const payload = token ? await verifyToken(token) : null;
      if (!payload) {
        return reply.status(401).send({
          error: 'Unauthorized',
          message: 'Valid Bearer token required',
        });
      }
      (req as { user?: { sub: string; accountType: string } }).user = payload;
    }
  });

  // GET /api/v1/products — Liste (öffentlich: nur published; optional createdBy)
  app.get<{ Querystring: { createdBy?: string; published?: string } }>(
    '/products',
    async (req, reply) => {
      const { createdBy, published } = req.query;
      const list = await listProducts({
        createdBy,
        publishedOnly: published !== 'false', // default: nur veröffentlichte
      });
      return reply.send({ products: list });
    }
  );

  // GET /api/v1/products/me — Eigene Produkte (inkl. Draft), JWT
  app.get('/products/me', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const list = await listProducts({ createdBy: user.sub, publishedOnly: false });
    return reply.send({ products: list });
  });

  // GET /api/v1/products/:id — öffentlich wenn published; bei Draft nur Besitzer (optional Auth)
  app.get<{ Params: { id: string } }>('/products/:id', async (req, reply) => {
    const product = await getProductById(req.params.id);
    if (!product) {
      return reply.status(404).send({ error: 'Not Found', message: 'Produkt nicht gefunden' });
    }
    if (product.status !== 'published') {
      let user = (req as { user?: { sub: string } }).user;
      if (!user) {
        const token = getBearerToken(req.headers.authorization);
        const payload = token ? await verifyToken(token) : null;
        user = payload ? { sub: payload.sub } : undefined;
      }
      if (!user || product.createdBy !== user.sub) {
        return reply.status(404).send({ error: 'Not Found', message: 'Produkt nicht gefunden' });
      }
    }
    return reply.send(product);
  });

  // POST /api/v1/products — Anlegen (Draft). TC-810-1: Nur Verified dürfen veröffentlichen; Anlegen nur für Experten mit Profil.
  app.post<{
    Body: { title: string; description: string; productType: string; priceCents: number };
  }>('/products', async (req, reply) => {
    const user = (req as { user?: { sub: string; accountType: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    if (user.accountType !== 'Experte') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Nur Experten können Produkte anbieten',
      });
    }
    const profile = await getProfileByUserId(user.sub);
    if (!profile) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Profil erforderlich (POST /profiles)',
      });
    }
    const body = req.body ?? {};
    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return reply.status(400).send({ error: 'ValidationError', message: 'title erforderlich' });
    }
    if (!body.description || typeof body.description !== 'string') {
      return reply.status(400).send({ error: 'ValidationError', message: 'description erforderlich' });
    }
    if (!body.productType || !PRODUCT_TYPES.includes(body.productType as ProductType)) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: `productType muss einer von ${PRODUCT_TYPES.join(', ')} sein`,
      });
    }
    const priceCents = Number(body.priceCents);
    if (!Number.isInteger(priceCents) || priceCents < 0) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'priceCents muss eine nicht-negative Ganzzahl sein',
      });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const product = await createProduct(
      id,
      {
        title: body.title.trim(),
        description: body.description.trim(),
        productType: body.productType as ProductType,
        priceCents,
        createdBy: user.sub,
      },
      now
    );
    return reply.status(201).send(product);
  });

  // PATCH /api/v1/products/:id — Update (nur Inhaber, nur Draft)
  app.patch<{
    Params: { id: string };
    Body: { title?: string; description?: string; priceCents?: number };
  }>('/products/:id', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const product = await getProductById(req.params.id);
    if (!product) {
      return reply.status(404).send({ error: 'Not Found', message: 'Produkt nicht gefunden' });
    }
    if (product.createdBy !== user.sub) {
      return reply.status(403).send({ error: 'Forbidden', message: 'Nur der Anbieter kann bearbeiten' });
    }
    if (product.status !== 'draft') {
      return reply.status(400).send({ error: 'Conflict', message: 'Nur Entwürfe sind bearbeitbar' });
    }
    const body = (req.body ?? {}) as { title?: string; description?: string; priceCents?: number };
    if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim().length === 0)) {
      return reply.status(400).send({ error: 'ValidationError', message: 'title darf nicht leer sein' });
    }
    if (body.priceCents !== undefined && (typeof body.priceCents !== 'number' || !Number.isInteger(body.priceCents) || body.priceCents < 0)) {
      return reply.status(400).send({ error: 'ValidationError', message: 'priceCents muss nicht-negative Ganzzahl sein' });
    }
    const patch: { title?: string; description?: string; priceCents?: number } = {};
    if (body.title !== undefined) patch.title = body.title.trim();
    if (body.description !== undefined) patch.description = body.description;
    if (body.priceCents !== undefined) patch.priceCents = body.priceCents;
    const now = new Date().toISOString();
    const updated = await updateProduct(req.params.id, patch, now);
    return reply.send(updated);
  });

  // POST /api/v1/products/:id/publish — TC-810-1: Nur wenn Verified (Verkaufsblockade)
  app.post<{ Params: { id: string } }>('/products/:id/publish', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const product = await getProductById(req.params.id);
    if (!product) {
      return reply.status(404).send({ error: 'Not Found', message: 'Produkt nicht gefunden' });
    }
    if (product.createdBy !== user.sub) {
      return reply.status(403).send({ error: 'Forbidden', message: 'Nur der Anbieter kann veröffentlichen' });
    }
    if (product.status === 'published') {
      return reply.status(400).send({ error: 'Conflict', message: 'Bereits veröffentlicht' });
    }
    const profile = await getProfileByUserId(user.sub);
    if (!profile || profile.trustStatus !== 'Verified') {
      return reply.status(403).send({
        error: 'Forbidden',
        message: 'Monetarisierung erfordert Verified-Status (TC-810-1). Bitte zuerst verifizieren lassen.',
      });
    }
    const now = new Date().toISOString();
    const published = await publishProduct(product.id, now);
    return reply.send(published);
  });

  // POST /api/v1/products/:id/purchase — Kauf einleiten (AFO-704: Stripe optional)
  app.post<{ Params: { id: string } }>('/products/:id/purchase', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const product = await getProductById(req.params.id);
    if (!product) {
      return reply.status(404).send({ error: 'Not Found', message: 'Produkt nicht gefunden' });
    }
    if (product.status !== 'published') {
      return reply.status(400).send({ error: 'Conflict', message: 'Produkt nicht käuflich' });
    }
    if (product.createdBy === user.sub) {
      return reply.status(400).send({ error: 'Conflict', message: 'Eigenes Produkt nicht kaufbar' });
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const stripePaymentIntentId: string | null = null;
    const order = await createOrder(id, product.id, user.sub, product, now, stripePaymentIntentId);
    const pi = await createPaymentIntent(order.id, product.priceCents, 'eur');
    if (pi.ok) {
      await updateOrderStripePaymentIntent(order.id, pi.paymentIntentId, now);
      return reply.status(201).send({
        order: { ...order, stripePaymentIntentId: pi.paymentIntentId },
        clientSecret: pi.clientSecret,
        message: 'Stripe Checkout: Frontend nutzt clientSecret zur Bestätigung.',
      });
    }
    return reply.status(201).send({
      order,
      message: 'Order angelegt. Für echte Zahlung: Stripe konfigurieren (STRIPE_SECRET_KEY, optional stripe-Paket).',
    });
  });

  // GET /api/v1/orders/me — Meine Bestellungen (Käufer + Verkäufer)
  app.get('/orders/me', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const orders = await listOrdersForUser(user.sub);
    return reply.send({ orders });
  });

  // GET /api/v1/orders/:id
  app.get<{ Params: { id: string } }>('/orders/:id', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const order = await getOrderById(req.params.id);
    if (!order) {
      return reply.status(404).send({ error: 'Not Found', message: 'Bestellung nicht gefunden' });
    }
    if (order.buyerUserId !== user.sub && order.sellerUserId !== user.sub) {
      return reply.status(403).send({ error: 'Forbidden' });
    }
    return reply.send(order);
  });

  // POST /api/v1/orders/:id/complete — Order als abgeschlossen markieren (AFO-704)
  // In Produktion: nach Stripe Webhook payment_intent.succeeded aufrufen; hier vereinfacht für Tests/Manuell.
  app.post<{ Params: { id: string } }>('/orders/:id/complete', async (req, reply) => {
    const user = (req as { user?: { sub: string } }).user;
    if (!user) return reply.status(401).send({ error: 'Unauthorized' });
    const order = await getOrderById(req.params.id);
    if (!order) {
      return reply.status(404).send({ error: 'Not Found', message: 'Bestellung nicht gefunden' });
    }
    if (order.buyerUserId !== user.sub && order.sellerUserId !== user.sub) {
      return reply.status(403).send({ error: 'Forbidden' });
    }
    if (order.status !== 'pending') {
      return reply.status(400).send({ error: 'Conflict', message: 'Order ist nicht mehr pending' });
    }
    const now = new Date().toISOString();
    const updated = await completeOrder(order.id, now);
    return reply.send(updated);
  });
}
