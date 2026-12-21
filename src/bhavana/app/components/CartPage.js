'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import { useStore } from '../store/StoreProvider';
import CustomerAuthModal from './CustomerAuthModal';
import AddressPickerModal from './AddressPickerModal';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function loadCheckoutScript() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let script = document.querySelector('script[data-razorpay-checkout]');
    if (script?.dataset.loaded === 'true') return resolve();
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.dataset.razorpayCheckout = 'true';
      document.body.appendChild(script);
    }
    script.addEventListener('load', () => { script.dataset.loaded = 'true'; resolve(); }, { once: true });
    script.addEventListener('error', reject, { once: true });
  });
}

export default function CartPage() {
  const router = useRouter();
  const { cart, ready, auth, saveAuth, selectedAddressId, selectAddress, changeCartQuantity, changeCartPacking, removeFromCart, clearCart } = useStore();
  const [products, setProducts] = useState([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [message, setMessage] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [deliveryQuote, setDeliveryQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');

  useEffect(() => {
    let active = true;
    api.GetBhavanaProducts()
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load the product catalogue.')))
      .then((result) => { if (active) setProducts(Array.isArray(result.data) ? result.data : []); })
      .catch((error) => { if (active) setMessage(error.message); })
      .finally(() => { if (active) setCatalogLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || !auth?.token || !selectedAddressId) {
      setDeliveryQuote(null);
      setQuoteError('');
      setQuoteLoading(false);
      return undefined;
    }
    let active = true;
    setQuoteLoading(true);
    setQuoteError('');
    api.GetBhavanaDeliveryQuote(selectedAddressId, auth.token)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not calculate delivery.');
        if (active) setDeliveryQuote(result.quote);
      })
      .catch((error) => { if (active) { setDeliveryQuote(null); setQuoteError(error.message || 'Could not calculate delivery.'); } })
      .finally(() => { if (active) setQuoteLoading(false); });
    return () => { active = false; };
  }, [ready, auth?.token, selectedAddressId]);

  const rows = useMemo(() => cart.map((item) => {
    const product = products.find((entry) => entry.slug === item.slug);
    const packing = product?.packaging?.find((entry) => String(entry.id) === String(item.packId));
    const unitPrice = Number(packing?.price ?? item.unitPrice);
    return { ...item, product, packing, unitPrice, available: Boolean(product && packing && Number.isFinite(unitPrice) && unitPrice > 0) };
  }), [cart, products]);
  const subtotal = rows.reduce((sum, item) => sum + (item.available ? item.unitPrice * item.quantity : 0), 0);
  const deliveryCharge = Number(deliveryQuote?.deliveryCharge || 0);
  const total = subtotal + deliveryCharge;
  const canCheckout = rows.length > 0 && catalogLoaded && rows.every((item) => item.available);

  async function startCheckout(customerAuth, addressId) {
    if (!canCheckout || isPaying) return;
    setIsPaying(true);
    setMessage('Preparing secure checkout…');
    try {
      const response = await api.CreateBhavanaPaymentOrder({ items: rows.map((item) => ({ slug: item.slug, packingId: String(item.packId), quantity: item.quantity })), addressId }, customerAuth.token);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not start payment.');
      await loadCheckoutScript();
      if (!window.Razorpay) throw new Error('Secure checkout could not load. Please retry.');

      let failureDetected = false;
      const openFailurePage = (orderId) => {
        failureDetected = true;
        window.location.assign(`/payment-failed/${encodeURIComponent(orderId)}`);
      };
      const checkout = new window.Razorpay({
        key: result.keyId,
        amount: result.order.amount,
        currency: result.order.currency,
        name: 'Bhavana Sweets & Namakeen',
        description: `${rows.length} ${rows.length === 1 ? 'cart item' : 'cart items'}`,
        order_id: result.order.id,
        prefill: { name: customerAuth.user.name, contact: customerAuth.user.phone },
        remember_customer: false,
        theme: { color: '#b5422d' },
        handler: async (paymentResult) => {
          try {
            const verifyResponse = await api.VerifyBhavanaPayment(paymentResult, customerAuth.token);
            const verification = await verifyResponse.json();
            if (verifyResponse.status === 402) {
              openFailurePage(paymentResult.razorpay_order_id);
              return;
            }
            if (!verifyResponse.ok || !verification.success) throw new Error(verification.message || 'Payment verification failed.');
            if (verification.paymentStatus === 'PAID') {
              clearCart();
              setIsRedirecting(true);
              router.replace(`/thank-you/${encodeURIComponent(paymentResult.razorpay_order_id)}`);
            } else {
              setMessage('Payment authorized and awaiting capture confirmation.');
            }
          } catch (error) {
            setMessage(error.message || 'Payment needs confirmation.');
          }
        },
        modal: { ondismiss: () => { if (failureDetected) openFailurePage(result.order.id); else setMessage('Checkout closed. Your cart is still saved.'); } },
      });
      checkout.on('payment.failed', (event) => {
        const orderId = event.error?.metadata?.order_id || result.order.id;
        const paymentId = event.error?.metadata?.payment_id;
        if (paymentId) {
          api.ReportBhavanaPaymentFailure({ orderId, paymentId }, customerAuth.token).catch(() => {});
        }
        openFailurePage(orderId);
      });
      checkout.open();
    } catch (error) {
      setMessage(error.message || 'Could not start payment. Please try again.');
    } finally {
      setIsPaying(false);
    }
  }

  function checkout() {
    if (!canCheckout || isPaying) return;
    if (!auth?.token) {
      setShowAuth(true);
      return;
    }
    setShowAddress(true);
  }

  return <>
    <SiteHeader activePage="cart" />
    <main className="cart-page section-wrap">
      <div className="cart-page-heading"><div><p className="product-kicker">YOUR SELECTION</p><h1>Your <em>cart.</em></h1><p>Thoughtfully packed, ready to share.</p></div><Link href="/sweets">Continue shopping <span>↗</span></Link></div>
      {!ready || !catalogLoaded ? <div className="cart-empty"><p>Loading your cart…</p></div> : !rows.length ? <section className="cart-empty"><span>♡</span><h2>Your cart is waiting for something lovely</h2><p>Explore our sweets and namkeen to add your favourites.</p><Link className="cart-continue-button" href="/sweets">Explore sweets</Link></section> : <div className="cart-layout">
        <section className="cart-items" aria-label="Cart items">
          {rows.map((item) => <article className="cart-item" key={`${item.slug}-${item.packId}`}>
            <Link className="cart-item-image" href={`/products/${item.slug}`} aria-label={`View ${item.product?.name || item.name}`}>
              {item.product?.imageUrl ? <Image src={item.product.imageUrl} alt={item.product.name} width={106} height={100} unoptimized /> : <span>✿</span>}
            </Link>
            <div className="cart-item-info"><Link href={`/products/${item.slug}`}><h2>{item.product?.name || item.name}</h2></Link>
              {item.product?.packaging?.length > 1 ? <label className="cart-pack-control"><span>Pack size</span><select aria-label={`Pack size for ${item.name}`} value={String(item.packId)} onChange={(event) => { const nextPacking = item.product.packaging.find((option) => String(option.id) === event.target.value); if (nextPacking) changeCartPacking(item.product, item.packId, nextPacking); }}>{item.product.packaging.map((option) => <option key={option.id} value={String(option.id)}>{option.label} — {money(option.price)}</option>)}</select></label> : <p>{item.packing?.label || item.packLabel}</p>}
              {item.available ? <b>{money(item.unitPrice)} each</b> : <b className="cart-unavailable">This pack is no longer available</b>}
            </div>
            <div className="cart-item-controls"><div className="quantity-control" aria-label={`Quantity for ${item.name}`}><button type="button" aria-label="Decrease quantity" onClick={() => item.quantity > 1 ? changeCartQuantity(item.product || { slug: item.slug, name: item.name }, -1, item.packing || { id: item.packId, label: item.packLabel, price: item.unitPrice }) : removeFromCart(item.slug, item.packId)}>−</button><output>{item.quantity}</output><button type="button" aria-label="Increase quantity" onClick={() => changeCartQuantity(item.product, 1, item.packing)} disabled={!item.available || item.quantity >= 50}>+</button></div>
              <strong>{item.available ? money(item.unitPrice * item.quantity) : '—'}</strong><button className="cart-remove" type="button" onClick={() => removeFromCart(item.slug, item.packId)}>Remove</button>
            </div>
          </article>)}
        </section>
        <aside className="cart-summary"><p className="cart-summary-kicker">ORDER SUMMARY</p><div className="cart-summary-line"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="cart-summary-line"><span>Delivery</span><span>{quoteLoading ? 'Calculating…' : deliveryQuote ? deliveryCharge ? money(deliveryCharge) : 'Free (within 2 km)' : selectedAddressId ? 'Select address again' : 'Choose address'}</span></div>{deliveryQuote && <p className="cart-delivery-distance">{deliveryQuote.distanceKm} km from the shop · first 2 km free, then ₹5/km (max ₹20)</p>}{quoteError && <p className="cart-feedback" role="status">{quoteError}</p>}<div className="cart-summary-total"><span>Total</span><strong>{money(total)}</strong></div><p className="cart-summary-note">Delivery charge is based on the address selected before payment.</p><button className="cart-checkout-button" type="button" disabled={!canCheckout || isPaying} onClick={checkout}>{isPaying ? 'Preparing checkout…' : 'Proceed to payment'} <span>↗</span></button><p className="cart-payment-note">Secure payment powered by Razorpay</p><p className="cart-feedback" aria-live="polite">{message}</p></aside>
      </div>}
    </main>
    <SiteFooter />
    {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); setShowAddress(true); }} />}
    {showAddress && auth?.token && <AddressPickerModal token={auth.token} user={auth.user} initialAddressId={selectedAddressId} onClose={() => setShowAddress(false)} onSelected={(address) => { selectAddress(address.id); setShowAddress(false); startCheckout(auth, address.id); }} />}
    {isRedirecting && <div className="payment-redirect-overlay" role="status" aria-live="polite"><div><span>✓</span><h2>Payment confirmed</h2><p>Preparing your order details…</p></div></div>}
  </>;
}
