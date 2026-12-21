'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '../store/StoreProvider';
import CustomerAuthModal from './CustomerAuthModal';

function priceLabel(product) {
  const prices = product.packaging.map((pack) => pack.price).filter(Boolean);
  if (!prices.length) return 'Ask in store';
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? `₹${low}` : `₹${low} – ₹${high}`;
}

export default function ProductCard({ product, compact = false, removeWishlistOnAdd = false }) {
  const { addToCart, changeCartQuantity, getCartQuantity, toggleWishlist, isWishlisted, auth, saveAuth } = useStore();
  const [showAuth, setShowAuth] = useState(false);
  const saved = isWishlisted(product.slug);
  const quantity = getCartQuantity(product);

  function addProductToCart() {
    if (quantity > 0) changeCartQuantity(product, 1);
    else addToCart(product);
    if (removeWishlistOnAdd && saved) toggleWishlist(product);
  }

  return (
    <article className={`product-card${compact ? ' compact-product-card' : ''}`}>
      <div className={`product-art art-${product.art}`}>
        <Link href={`/products/${product.slug}`} className="product-art-link" aria-label={`View ${product.name}`}>
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="product-card-photo" /> : <><span className="product-plate"><i>✺ ✿ ◆</i></span><span className="product-art-label">BHAVANA</span></>}
        </Link>
        <button type="button" className={`product-wishlist${saved ? ' is-saved' : ''}`} aria-label={saved ? `Remove ${product.name} from wishlist` : auth?.token ? `Add ${product.name} to wishlist` : `Sign in to add ${product.name} to wishlist`} aria-pressed={saved} onClick={() => auth?.token ? toggleWishlist(product) : setShowAuth(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" /></svg></button>
      </div>
      {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); }} />}
      <div className="product-info"><Link className="product-name-link" href={`/products/${product.slug}`}><h3>{product.name}</h3></Link><span>{product.category.toUpperCase()}</span>
        <div className="product-card-actions"><b>{priceLabel(product)}</b>{quantity > 0 ? <button className="product-added-button" type="button" aria-label={`${product.name} added to cart`} disabled>Added ✓</button> : <button type="button" aria-label={`Add ${product.name} to cart`} onClick={addProductToCart}>Add <span>＋</span></button>}</div>
      </div>
    </article>
  );
}
