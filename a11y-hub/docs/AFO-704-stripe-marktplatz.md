# AFO-704: Stripe Checkout & Split-Payment (Marktplatz)

**Team:** Badfellas / Rockstars  
**Kontext:** Digitale Güter (Kurse, Templates) im A11y Match; Plattform-Provision vs. Experten-Erlös.

## Stand

- **Order-Split** in DB und Store umgesetzt: `platformFeeCents`, `sellerAmountCents` (z. B. 15 % Plattform).
- **Purchase-Flow:** `POST /api/v1/products/:id/purchase` legt Order an und gibt optional `clientSecret` zurück, wenn Stripe konfiguriert ist.
- **completeOrder:** `POST /api/v1/orders/:id/complete` setzt Order auf `completed` (für manuelle Tests oder nach Webhook).

## Stripe aktivieren

1. **Paket (optional):**  
   `npm install stripe` in `apps/a11y-match`.

2. **Umgebung:**  
   In `.env` von a11y-match:
   - `STRIPE_SECRET_KEY=sk_...` (Secret Key aus Stripe Dashboard)
   - Optional: `STRIPE_WEBHOOK_SECRET=whsec_...` für Webhook-Signaturprüfung

3. **Ablauf:**
   - Frontend ruft `POST /products/:id/purchase` auf, erhält `order` und `clientSecret`.
   - Frontend bestätigt Zahlung mit Stripe.js (confirmCardPayment(clientSecret)).
   - Bei Erfolg: Backend entweder über **Webhook** `payment_intent.succeeded` (mit Signaturprüfung) oder vorerst manuell `POST /orders/:id/complete` aufrufen.

4. **Webhook (Produktion):**  
   - **POST /api/v1/webhooks/stripe** (a11y-match) — Raw-Body, Signaturprüfung mit `STRIPE_WEBHOOK_SECRET`, bei `payment_intent.succeeded` → `completeOrder(metadata.orderId)`.  
   - In Stripe Dashboard: Webhook-Endpoint anlegen, Event `payment_intent.succeeded` auswählen, Signing Secret (`whsec_...`) als `STRIPE_WEBHOOK_SECRET` in .env setzen.

## Referenz

- Store: `createOrder`, `updateOrderStripePaymentIntent`, `completeOrder` in `apps/a11y-match/src/db/store.ts`
- Stripe-Helfer: `createPaymentIntent`, `isStripeConfigured` in `apps/a11y-match/src/lib/stripe.ts`
