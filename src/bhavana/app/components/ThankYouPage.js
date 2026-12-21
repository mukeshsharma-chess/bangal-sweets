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
const dateLabel = (value) => value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }) : '—';

export default function ThankYouPage({ orderId }) {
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
    api.GetBhavanaOrder(orderId, auth.token).then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not load your order.');
      if (active) setOrder(result.order);
    }).catch((error) => { if (active) setMessage(error.message || 'Could not load your order.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [ready, auth?.token, orderId]);

  const address = order?.deliveryAddress;
  const addressText = address ? [address.addressLine1, address.addressLine2, address.neighborhood, address.locality, address.landmark, address.city, address.state, address.postalCode, address.country].filter(Boolean).join(', ') : '';

  return <>
    <SiteHeader />
    <main className="cart-page section-wrap thank-you-page">
      {loading ? <section className="cart-empty"><p>Loading your order…</p></section> : message ? <section className="cart-empty"><span>!</span><h2>We couldn’t load this order</h2><p>{message}</p><Link className="cart-continue-button" href="/account#orders">View your orders</Link></section> : order ? <>
        <section className="thank-you-banner"><span aria-hidden="true">✓</span><p className="product-kicker">ORDER CONFIRMED</p><h1>Thank you, {order.customerName?.split(' ')[0] || 'for your order'}.</h1><p>Your payment is {order.paymentStatus === 'PAID' ? 'confirmed' : 'being confirmed'} and your sweets are getting ready.</p></section>
        <section className="invoice-card" aria-label="Order invoice">
          <header className="invoice-heading"><div><p className="cart-summary-kicker">BHAVANA SWEETS &amp; NAMAKEEN</p><h2>Order invoice</h2></div><button type="button" onClick={() => window.print()}>Print invoice <span>↗</span></button></header>
          <div className="invoice-meta"><p><span>Invoice / order</span><strong>{order.orderNumber}</strong></p><p><span>Order date</span><strong>{dateLabel(order.createdAt)}</strong></p><p><span>Payment status</span><strong className={`order-status status-${String(order.paymentStatus || '').toLowerCase()}`}>{order.paymentStatus}</strong></p>{order.paymentId && <p><span>Payment reference</span><strong>{order.paymentId}</strong></p>}</div>
          <div className="invoice-customer"><div><span>BILLED TO</span><strong>{order.customerName}</strong><p>{order.customerPhone}</p></div>{address && <div><span>DELIVER TO · {address.label}</span><strong>{address.recipientName}</strong><p>{addressText}</p></div>}</div>
          <div className="invoice-table-wrap"><table className="invoice-table"><thead><tr><th>Product</th><th>Pack</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>{(order.items || []).map((item, index) => <tr key={`${item.productSlug}-${item.packingId}-${index}`}><td>{item.productName}</td><td>{item.packingLabel}</td><td>{item.quantity}</td><td>{money(item.unitPrice)}</td><td>{money(item.lineTotal)}</td></tr>)}</tbody></table></div>
          <div className="invoice-breakdown"><p><span>Subtotal</span><b>{money(order.subtotal ?? (Number(order.amount) / 100 - Number(order.deliveryCharge || 0)))}</b></p><p><span>Delivery charge</span><b>{Number(order.deliveryCharge || 0) ? money(order.deliveryCharge) : 'Free'}</b></p><div className="invoice-total"><span>Total paid</span><strong>{money(Number(order.amount) / 100)}</strong></div></div>
          <p className="invoice-note">Thank you for choosing Bhavana. Please keep this invoice for your records.</p>
        </section>
        <div className="thank-you-actions"><Link className="cart-continue-button" href="/sweets">Continue shopping</Link><Link href="/account#orders">View order history ↗</Link></div>
      </> : null}
    </main>
    <SiteFooter />
    {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); }} />}
  </>;
}
