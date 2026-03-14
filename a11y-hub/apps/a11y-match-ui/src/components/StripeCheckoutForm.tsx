/**
 * Stripe Checkout: Karte eingeben und Zahlung für PaymentIntent abschließen.
 * Nutzt clientSecret vom Backend (purchaseProduct).
 */
import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

interface StripeCheckoutFormProps {
  clientSecret: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function StripeCheckoutForm({ clientSecret, onSuccess, onCancel }: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    const card = elements.getElement(CardElement);
    if (!card) return;
    setError(null);
    setProcessing(true);
    try {
      const { error: confirmError } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card },
      });
      if (confirmError) {
        setError(confirmError.message ?? 'Zahlung fehlgeschlagen');
        setProcessing(false);
        return;
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Zahlung fehlgeschlagen');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} aria-labelledby="stripe-checkout-heading">
      <h3 id="stripe-checkout-heading">Zahlung abschließen</h3>
      <div style={{ marginBottom: '1rem', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px', background: '#fff' }}>
        <CardElement
          options={{
            style: { base: { fontSize: '16px' } },
          }}
          aria-label="Kartendaten"
        />
      </div>
      {error && (
        <div role="alert" style={{ color: '#b71c1c', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="submit" disabled={!stripe || processing} aria-busy={processing}>
          {processing ? 'Wird verarbeitet…' : 'Zahlung abschließen'}
        </button>
        <button type="button" onClick={onCancel} disabled={processing}>
          Abbrechen
        </button>
      </div>
    </form>
  );
}
