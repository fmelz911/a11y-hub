import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { getProducts, purchaseProduct, getOrder, getMyOrders, type Product, type Order } from '../api/client';
import StripeCheckoutForm from '../components/StripeCheckoutForm';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

const POLL_INTERVAL_MS = 2000;
const POLL_ATTEMPTS = 10;

export default function Marktplatz() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<{ clientSecret: string; orderId: string } | null>(null);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const pollCountRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    getProducts()
      .then(({ products: list, total: t }) => {
        if (!cancelled) {
          setProducts(list);
          setTotal(t);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Laden fehlgeschlagen');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    getMyOrders()
      .then(({ orders }) => { if (!cancelled) setMyOrders(orders); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [successOrder?.status]);

  const handlePurchase = async (productId: string) => {
    setPurchasingId(productId);
    setError(null);
    setStatusMessage(null);
    setCheckout(null);
    try {
      const result = await purchaseProduct(productId);
      if (result.clientSecret && stripePromise) {
        setCheckout({ clientSecret: result.clientSecret, orderId: result.order.id });
      } else {
        setStatusMessage(
          result.clientSecret && !stripePromise
            ? 'Bestellung angelegt. Stripe ist nicht konfiguriert (VITE_STRIPE_PUBLISHABLE_KEY).'
            : `Bestellung ${result.order.id} angelegt (Status: ${result.order.status}).`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kauf fehlgeschlagen');
    } finally {
      setPurchasingId(null);
    }
  };

  const closeCheckout = () => {
    setCheckout(null);
    setStatusMessage(null);
    setSuccessOrder(null);
  };

  const pollOrderStatus = (orderId: string) => {
    pollCountRef.current = 0;
    const run = () => {
      if (pollCountRef.current >= POLL_ATTEMPTS) return;
      pollCountRef.current += 1;
      getOrder(orderId)
        .then((order) => {
          if (order.status === 'completed') {
            setSuccessOrder(order);
            return;
          }
          setTimeout(run, POLL_INTERVAL_MS);
        })
        .catch(() => setTimeout(run, POLL_INTERVAL_MS));
    };
    run();
  };

  const onPaymentSuccess = (orderId: string) => {
    setCheckout(null);
    setStatusMessage('Zahlung erfolgreich. Bestellung wird verarbeitet…');
    setSuccessOrder({ id: orderId, productId: '', buyerUserId: '', amountCents: 0, status: 'pending' } as Order);
    pollOrderStatus(orderId);
  };

  if (loading) return <p aria-live="polite">Lade Produkte…</p>;

  return (
    <section aria-labelledby="marktplatz-heading">
      <h1 id="marktplatz-heading">Marktplatz</h1>
      {error && (
        <div role="alert" aria-live="polite" style={{ color: '#b71c1c', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      {statusMessage && (
        <p role="status" aria-live="polite" style={{ color: '#1b5e20', marginBottom: '1rem' }}>
          {statusMessage}
        </p>
      )}
      {successOrder && (
        <div
          role="status"
          aria-live="polite"
          style={{
            marginBottom: '1.5rem',
            padding: '1rem',
            background: successOrder.status === 'completed' ? '#e8f5e9' : '#fff8e1',
            border: '1px solid #2e7d32',
            borderRadius: '0.5rem',
          }}
        >
          <h3>Bestellung {successOrder.status === 'completed' ? 'abgeschlossen' : 'wird verarbeitet'}</h3>
          <p><strong>Bestellnummer:</strong> {successOrder.id}</p>
          <p><strong>Status:</strong> {successOrder.status === 'completed' ? 'Bezahlt' : 'Wird bestätigt…'}</p>
          <p>
            <Link to="/marktplatz">Zurück zum Marktplatz</Link>
            {' · '}
            <Link to="/marktplatz#meine-bestellungen">Meine Bestellungen</Link>
          </p>
        </div>
      )}

      {checkout && stripePromise && (
        <div
          role="dialog"
          aria-labelledby="stripe-checkout-heading"
          style={{
            marginBottom: '1.5rem',
            padding: '1.5rem',
            border: '1px solid #333',
            borderRadius: '0.5rem',
            background: '#fafafa',
          }}
        >
          <Elements stripe={stripePromise} options={{ clientSecret: checkout.clientSecret }}>
            <StripeCheckoutForm
              clientSecret={checkout.clientSecret}
              onSuccess={() => onPaymentSuccess(checkout.orderId)}
              onCancel={closeCheckout}
            />
          </Elements>
        </div>
      )}

      <p role="status" aria-live="polite">
        {total} {total === 1 ? 'Produkt' : 'Produkte'} gefunden.
      </p>

      {products.length === 0 ? (
        <p>Keine Produkte verfügbar.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {products.map((p) => (
            <li
              key={p.id}
              style={{
                padding: '1rem',
                marginBottom: '1rem',
                background: '#fff',
                border: '1px solid #ddd',
                borderRadius: '0.25rem',
              }}
            >
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <p>
                <strong>{(p.priceCents / 100).toFixed(2)} €</strong> — {p.productType}
              </p>
              <button
                type="button"
                onClick={() => handlePurchase(p.id)}
                disabled={purchasingId === p.id}
                aria-busy={purchasingId === p.id}
              >
                {purchasingId === p.id ? 'Wird gekauft…' : 'Kaufen'}
              </button>
            </li>
          ))}
        </ul>
      )}

      <section id="meine-bestellungen" aria-labelledby="meine-bestellungen-heading" style={{ marginTop: '2rem' }}>
        <h2 id="meine-bestellungen-heading">Meine Bestellungen</h2>
        {myOrders.length === 0 ? (
          <p>Keine Bestellungen.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {myOrders.map((o) => (
              <li key={o.id} style={{ padding: '0.75rem', marginBottom: '0.5rem', border: '1px solid #eee', borderRadius: '0.25rem' }}>
                <strong>{o.id}</strong> — {(o.amountCents / 100).toFixed(2)} € — Status: {o.status === 'completed' ? 'Bezahlt' : o.status}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
