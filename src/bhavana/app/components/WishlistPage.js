'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import ProductCard from './ProductCard';
import CustomerAuthModal from './CustomerAuthModal';
import { useStore } from '../store/StoreProvider';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

export default function WishlistPage() {
  const { ready, auth, saveAuth, wishlist } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    let active = true;
    api.GetBhavanaProducts()
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.data)) throw new Error(result.message || 'Could not load the product catalogue.');
        if (active) setProducts(Array.isArray(result.data) ? result.data : []);
      })
      .catch((requestError) => { if (active) setError(requestError.message || 'Could not load saved products.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const savedProducts = useMemo(() => wishlist.map((slug) => products.find((product) => product.slug === slug)).filter(Boolean), [wishlist, products]);

  return <>
    <SiteHeader />
    <main className="wishlist-page section-wrap">
      <div className="cart-page-heading"><div><p className="product-kicker">YOUR SAVED FAVOURITES</p><h1>Your <em>wishlist.</em></h1><p>Keep the sweets and namkeen you love close by.</p></div><Link href="/sweets">Continue shopping <span>↗</span></Link></div>
      {!ready || loading ? <section className="cart-empty"><p>Loading your wishlist…</p></section> : error ? <section className="cart-empty"><span>!</span><h2>Could not load your wishlist</h2><p>{error}</p></section> : !auth?.token ? <section className="cart-empty"><span>♡</span><h2>Sign in to view your wishlist</h2><p>Your saved products are available when you’re signed in.</p><button className="cart-continue-button" type="button" onClick={() => setShowAuth(true)}>Login <span>↗</span></button></section> : !savedProducts.length ? <section className="cart-empty"><span>♡</span><h2>Your wishlist is empty</h2><p>Tap the heart on a product to save it here.</p><Link className="cart-continue-button" href="/sweets">Explore sweets</Link></section> : <section className="wishlist-grid" aria-label="Saved products">{savedProducts.map((product) => <ProductCard key={product.slug} product={product} removeWishlistOnAdd />)}</section>}
    </main>
    <SiteFooter />
    {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); }} />}
  </>;
}
