'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import CustomerAuthModal from './CustomerAuthModal';
import { useStore } from '../store/StoreProvider';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function PaymentFailedPage({ orderId }) {
  const { ready, auth, saveAuth } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!auth?.token) {
      setLoading(false);
      setShowAuth(true);
      return;
    }
    let active = true;
    api.GetBhavanaOrder(orderId, auth.token)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not load this order.');
        if (active) setOrder(result.order);
      })
      .catch((error) => { if (active) setMessage(error.message || 'Could not load this order.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ready, auth?.token, orderId]);

  return <>
    <SiteHeader />
    <main className="cart-page section-wrap payment-failed-page">
      {loading ? <section className="cart-empty"><p>Loading your order…</p></section> : message ? <section className="cart-empty"><span>!</span><h2>We couldn’t load this order</h2><p>{message}</p><Link className="cart-continue-button" href="/cart">Return to cart</Link></section> : <>
        <section className="payment-failed-banner"><span aria-hidden="true">×</span><p className="product-kicker">PAYMENT NOT COMPLETED</p><h1>Your payment didn’t go through.</h1><p>Your order details are still available. You can return to checkout and try again.</p></section>
        {order && <section className="payment-failed-order"><div><span>ORDER</span><strong>{order.orderNumber}</strong></div><div><span>STATUS</span><strong className="order-status status-failed">PAYMENT FAILED</strong></div><div><span>AMOUNT</span><strong>{money(Number(order.amount) / 100)}</strong></div><ul>{(order.items || []).map((item, index) => <li key={`${item.productSlug}-${item.packingId}-${index}`}><span>{item.quantity} × {item.productName} · {item.packingLabel}</span><b>{money(item.lineTotal)}</b></li>)}</ul></section>}
        <div className="payment-failed-actions"><Link className="cart-continue-button" href="/cart">Return to cart</Link><Link href="/sweets">Continue shopping ↗</Link></div>
        <p className="payment-failed-help">If your bank has temporarily placed a hold, it will be handled by your bank. Contact us if the amount is debited but the order remains unpaid.</p>
      </>}
    </main>
    <SiteFooter />
    {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); }} />}
  </>;
}
