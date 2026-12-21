'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '../store/StoreProvider';
import CustomerAuthModal from './CustomerAuthModal';
import AddressPickerModal from './AddressPickerModal';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

function getPriceLabel(product) {
  const prices = product.packaging.map((pack) => pack.price).filter(Boolean);
  if (!prices.length) return 'Call for today’s price';
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? `₹${low}` : `₹${low} – ₹${high}`;
}

export default function PurchasePanel({ product }) {
  const router = useRouter();
  const { addToCart, getCartQuantity, toggleWishlist, isWishlisted, auth, saveAuth, selectedAddressId, selectAddress } = useStore();
  const [packingId, setPackingId] = useState(product.packaging[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [authIntent, setAuthIntent] = useState('checkout');
  const [deliveryQuote, setDeliveryQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const hasPricing = product.packaging.length > 0;
  const selectedPackingId = product.packaging.some((option) => option.id === packingId) ? packingId : product.packaging[0]?.id || '';
  const selectedPacking = product.packaging.find((option) => option.id === selectedPackingId);
  const selectedPackingQuantity = selectedPacking ? getCartQuantity(product, selectedPacking) : 0;
  const saved = isWishlisted(product.slug);

  useEffect(() => {
    if (!auth?.token || !selectedAddressId) {
      setDeliveryQuote(null);
      return undefined;
    }
    let active = true;
    setQuoteLoading(true);
    api.GetBhavanaDeliveryQuote(selectedAddressId, auth.token)
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not calculate delivery.');
        if (active) setDeliveryQuote(result.quote);
      })
      .catch(() => { if (active) setDeliveryQuote(null); })
      .finally(() => { if (active) setQuoteLoading(false); });
    return () => { active = false; };
  }, [auth?.token, selectedAddressId]);

  function addProduct() {
    if (!hasPricing) {
      setMessage('Call the shop to confirm today’s price and availability.');
      return;
    }
    const packing = selectedPacking;
    if (!packing) {
      setMessage('Choose a valid pack size first.');
      return;
    }
    addToCart(product, packing, quantity);
    setMessage(`${quantity} × ${packing.label} ${product.name} added to your cart.`);
  }

  async function startPayment(customerAuth, addressId) {
    if (!selectedPacking || isPaying) return;
    setIsPaying(true);
    setMessage('Preparing secure checkout…');
    try {
      const response = await api.CreateBhavanaPaymentOrder({ slug: product.slug, packingId: String(selectedPacking.id), quantity, addressId }, customerAuth.token);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not start payment.');

      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const existing = document.querySelector('script[data-razorpay-checkout]');
          if (existing) {
            if (existing.dataset.loaded === 'true') {
              resolve();
              return;
            }
            existing.addEventListener('load', resolve, { once: true });
            existing.addEventListener('error', reject, { once: true });
            if (window.Razorpay) resolve();
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.async = true;
          script.dataset.razorpayCheckout = 'true';
          script.onload = () => { script.dataset.loaded = 'true'; resolve(); };
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }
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
        description: `${product.name} · ${selectedPacking.label} × ${quantity}`,
        order_id: result.order.id,
        prefill: { name: customerAuth.user.name, contact: customerAuth.user.phone },
        remember_customer: false,
        theme: { color: '#b5422d' },
        handler: async (paymentResult) => {
          try {
            const verification = await api.VerifyBhavanaPayment(paymentResult, customerAuth.token);
            const verified = await verification.json();
            if (verification.status === 402) {
              openFailurePage(paymentResult.razorpay_order_id);
              return;
            }
            if (!verification.ok || !verified.success) throw new Error(verified.message || 'Payment verification failed.');
            if (verified.paymentStatus === 'PAID') {
              setIsRedirecting(true);
              router.replace(`/thank-you/${encodeURIComponent(paymentResult.razorpay_order_id)}`);
            }
            else setMessage('Payment authorized and awaiting capture confirmation.');
          } catch (error) {
            setMessage(error.message || 'Payment was received but needs confirmation.');
          }
        },
        modal: { ondismiss: () => { if (failureDetected) openFailurePage(result.order.id); else setMessage('Checkout closed. Your order has not been paid.'); } },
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

  function buyNow() {
    if (!auth?.token) {
      setAuthIntent('checkout');
      setShowAuth(true);
      return;
    }
    setShowAddress(true);
  }

  function wishlistProduct() {
    if (!auth?.token) {
      setAuthIntent('wishlist');
      setShowAuth(true);
      return;
    }
    toggleWishlist(product);
    setMessage(saved ? 'Removed from your wishlist.' : 'Added to your wishlist.');
  }

  return (
    <div className="purchase-panel" id="purchase">
      <div className="purchase-price">{getPriceLabel(product)}</div>
      {hasPricing ? <label className="packing-control"><span>PACKING</span><select value={selectedPackingId} onChange={(event) => { setPackingId(event.target.value); setMessage(''); }}>{product.packaging.map((option) => <option value={option.id} key={option.id}>{option.label} — ₹{option.price}</option>)}</select></label> : <p className="packing-unavailable">Packing and price depend on today’s selection. Call to confirm.</p>}
      <div className="purchase-actions"><div className="quantity-control" aria-label="Quantity selector"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><output aria-live="polite">{quantity}</output><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => value + 1)}>+</button></div>
        {hasPricing ? <><button className="add-cart-button" type="button" onClick={addProduct} disabled={selectedPackingQuantity > 0}>{selectedPackingQuantity > 0 ? 'Added ✓' : 'Add to cart'} {selectedPackingQuantity > 0 ? null : <span>↗</span>}</button><button className="add-cart-button buy-now-button" type="button" onClick={buyNow} disabled={isPaying}>{isPaying ? 'Please wait…' : 'Buy now'} <span>↗</span></button></> : <a className="add-cart-button call-to-order" href="tel:+919004121413">Call to order <span>↗</span></a>}
      </div>
      {deliveryQuote && <p className="purchase-delivery-estimate">Delivery: {deliveryQuote.deliveryCharge ? `₹${deliveryQuote.deliveryCharge}` : 'Free (within 2 km)'} · {deliveryQuote.distanceKm} km from the shop</p>}
      <button type="button" className={`wishlist-button${saved ? ' is-saved' : ''}`} aria-pressed={saved} onClick={wishlistProduct}><span>{saved ? '♥' : '♡'}</span> {saved ? 'Saved to wishlist' : 'Add to wishlist'}</button>
      <p className="cart-feedback" aria-live="polite">{message}</p>
      {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); if (authIntent === 'wishlist') { toggleWishlist(product); setMessage('Added to your wishlist.'); } else setShowAddress(true); }} />}
      {showAddress && auth?.token && <AddressPickerModal token={auth.token} user={auth.user} initialAddressId={selectedAddressId} onClose={() => setShowAddress(false)} onSelected={(address) => { selectAddress(address.id); setDeliveryQuote(null); setShowAddress(false); startPayment(auth, address.id); }} />}
      {isRedirecting && <div className="payment-redirect-overlay" role="status" aria-live="polite"><div><span>✓</span><h2>Payment confirmed</h2><p>Preparing your order details…</p></div></div>}
    </div>
  );
}
