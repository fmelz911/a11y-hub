/**
 * AFO-904: Premium-Platzierung für App buchen (Tech-Vendor, Stripe-Checkout).
 */
import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { purchaseAppSponsoring } from '../api/client';
import StripeCheckoutForm from '../components/StripeCheckoutForm';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

export default function AppSponsoring() {
  const [appId, setAppId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<{ clientSecret: string; orderId: string } | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = appId.trim();
    if (!id) {
      setError('Bitte App-ID angeben.');
      return;
    }
    setLoading(true);
    setError(null);
    setCheckout(null);
    setSuccess(false);
    try {
      const result = await purchaseAppSponsoring(id);
      if (result.clientSecret && stripePromise) {
        setCheckout({ clientSecret: result.clientSecret, orderId: result.order.id });
      } else {
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Buchung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const closeCheckout = () => {
    setCheckout(null);
  };

  const onPaymentSuccess = () => {
    setCheckout(null);
    setSuccess(true);
  };

  return (
    <section aria-labelledby="app-sponsoring-heading">
      <h1 id="app-sponsoring-heading">Premium-Platzierung (App-Sponsoring)</h1>
      <p>
        Als Tech-Vendor können Sie eine gebührenpflichtige Premium-Platzierung für Ihre App im Tech Guide buchen (AFO-904).
      </p>
      {error && (
        <div role="alert" style={{ color: '#b71c1c', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      {success && (
        <p role="status" style={{ color: '#1b5e20', marginBottom: '1rem' }}>
          Premium-Platzierung gebucht. Die App wird für 30 Tage hervorgehoben.
        </p>
      )}
      {!success && !checkout && (
        <form onSubmit={handleSubmit} aria-labelledby="form-heading">
          <h2 id="form-heading">Premium buchen</h2>
          <label htmlFor="app-id">App-ID (aus dem Tech Guide)</label>
          <input
            id="app-id"
            type="text"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder="z. B. uuid-der-app"
            disabled={loading}
            style={{ display: 'block', marginBottom: '1rem', padding: '0.5rem', minWidth: '20rem' }}
            required
          />
          <button type="submit" disabled={loading} aria-busy={loading}>
            {loading ? 'Wird geladen…' : 'Premium buchen (9,90 €)'}
          </button>
        </form>
      )}
      {checkout && stripePromise && (
        <div
          role="dialog"
          aria-labelledby="stripe-checkout-heading"
          style={{
            marginTop: '1.5rem',
            padding: '1.5rem',
            border: '1px solid #333',
            borderRadius: '0.5rem',
            background: '#fafafa',
          }}
        >
          <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret }}>
            <StripeCheckoutForm
              clientSecret={checkout.clientSecret}
              onSuccess={onPaymentSuccess}
              onCancel={closeCheckout}
            />
          </Elements>
        </div>
      )}
    </section>
  );
}
