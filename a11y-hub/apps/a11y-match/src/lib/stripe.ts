/**
 * AFO-704: Stripe Payment Intent (optional).
 * Wenn STRIPE_SECRET_KEY gesetzt ist und das Paket "stripe" installiert ist,
 * wird ein Payment Intent erstellt; sonst bleibt die Anwendung ohne Stripe lauffähig.
 *
 * Env: STRIPE_SECRET_KEY (sk_...), optional STRIPE_WEBHOOK_SECRET (whsec_...) für Webhooks.
 */
export type StripePaymentIntentResult =
  | { ok: true; paymentIntentId: string; clientSecret: string }
  | { ok: false; reason: string };

export async function createPaymentIntent(
  orderId: string,
  amountCents: number,
  currency: string = 'eur'
): Promise<StripePaymentIntentResult> {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !secret.startsWith('sk_')) {
    return { ok: false, reason: 'STRIPE_SECRET_KEY not set' };
  }
  try {
    const { default: Stripe } = await import('stripe');
    const api = new Stripe(secret);
    const pi = await api.paymentIntents.create({
      amount: amountCents,
      currency: currency.toLowerCase(),
      automatic_payment_methods: { enabled: true },
      metadata: { orderId },
    });
    if (!pi.client_secret || !pi.id) {
      return { ok: false, reason: 'Stripe did not return client_secret' };
    }
    return { ok: true, paymentIntentId: pi.id, clientSecret: pi.client_secret };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, reason: msg };
  }
}

export function isStripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY;
  return Boolean(key && key.startsWith('sk_'));
}
