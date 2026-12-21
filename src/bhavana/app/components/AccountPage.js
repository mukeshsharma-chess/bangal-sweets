'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import CustomerAuthModal from './CustomerAuthModal';
import OrderDetailsModal from './OrderDetailsModal';
import { useStore } from '../store/StoreProvider';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function AccountPage() {
  const { ready, auth, saveAuth } = useStore();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [orderPage, setOrderPage] = useState(1);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadAccount = useCallback(async () => {
    if (!auth?.token) return;
    setOrdersLoading(true);
    try {
      const response = await api.GetBhavanaAccount(auth.token, orderPage);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not load account.');
      setProfile(result.user);
      setName(result.user.name || '');
      setOrders(result.orders || []);
      setTotalOrders(Number(result.pagination?.total || 0));
      setMessage('');
    } catch (error) {
      setMessage(error.message || 'Could not load account.');
    } finally {
      setOrdersLoading(false);
    }
  }, [auth?.token, orderPage]);

  useEffect(() => { if (ready && auth?.token) loadAccount(); }, [ready, auth?.token, loadAccount]);

  async function saveProfile(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await api.UpdateBhavanaAccount({ name }, auth.token);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not save profile.');
      saveAuth({ token: result.token, user: result.user });
      setProfile(result.user);
      setMessage('Profile saved.');
    } catch (error) {
      setMessage(error.message || 'Could not save profile.');
    } finally {
      setBusy(false);
    }
  }

  return <>
    <SiteHeader activePage="account" />
    <main className="account-page section-wrap">
      <div className="cart-page-heading"><div><p className="product-kicker">YOUR BHAVANA ACCOUNT</p><h1>Your <em>account.</em></h1><p>Profile details and order history in one place.</p></div></div>
      {!ready ? <div className="cart-empty"><p>Loading account…</p></div> : !auth?.token ? <section className="cart-empty"><span>♙</span><h2>Sign in to see your account</h2><p>Use your mobile number to view your profile and orders.</p><button className="cart-continue-button" type="button" onClick={() => setShowAuth(true)}>Sign in with mobile</button></section> : <div className="account-layout">
        <section className="account-profile" id="profile"><p className="cart-summary-kicker">PROFILE</p><form onSubmit={saveProfile}><label>Full name<input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} /></label><label>Mobile number<input value={profile?.phone || auth.user.phone || ''} readOnly /></label><button className="cart-checkout-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></form>{message && <p className="account-message" aria-live="polite">{message}</p>}</section>
        <section className="account-orders" id="orders"><div className="account-orders-heading"><div><p className="cart-summary-kicker">YOUR PURCHASES</p><h2>Order history</h2></div><span>{totalOrders} {totalOrders === 1 ? 'order' : 'orders'}</span></div>
          {ordersLoading && !orders.length ? <p className="account-empty-orders">Loading your orders…</p> : !orders.length ? <p className="account-empty-orders">Your paid and pending orders will appear here.</p> : <div className={`account-order-list${ordersLoading ? ' is-loading' : ''}`}>{orders.map((order) => <article className="account-order-entry" key={order.id}><button className="account-order-row" type="button" onClick={() => setSelectedOrder(order)}>
            <span className="account-order-row-main"><strong>Order #{order.razorpayOrderId || order.id}</strong><small>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</small></span>
            <span className="account-order-row-items">{order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}<small>{order.items?.slice(0, 2).map((item) => item.productName).join(', ')}{order.items?.length > 2 ? ` +${order.items.length - 2} more` : ''}</small></span>
            <strong className="account-order-row-total">{money(Number(order.amount) / 100)}</strong>
            <b className={`order-status status-${String(order.paymentStatus || 'pending').toLowerCase()}`}>{order.paymentStatus || 'PENDING'}</b>
            <span className="account-order-open" aria-hidden="true">↗</span>
          </button>{order.paymentStatus === 'PAID' && <div className="account-order-review-links"><span>Review purchased products</span>{[...new Map((order.items || []).filter((item) => item.productSlug).map((item) => [item.productSlug, item])).values()].map((item) => <Link key={item.productSlug} href={`/products/${encodeURIComponent(item.productSlug)}#product-reviews-heading`}>{item.productName} <span>↗</span></Link>)}</div>}</article>)}</div>}
          {totalOrders > 10 && <nav className="account-order-pagination" aria-label="Order history pages"><button type="button" onClick={() => setOrderPage((page) => Math.max(1, page - 1))} disabled={orderPage <= 1 || ordersLoading}>Previous</button><span>Page {orderPage} of {Math.ceil(totalOrders / 10)}</span><button type="button" onClick={() => setOrderPage((page) => Math.min(Math.ceil(totalOrders / 10), page + 1))} disabled={orderPage >= Math.ceil(totalOrders / 10) || ordersLoading}>Next</button></nav>}
        </section>
      </div>}
    </main>
    <SiteFooter />
    {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); }} />}
    {selectedOrder && <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
  </>;
}
