'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { getCategoryProductSlug, getNamkeenProductSlug } from '../../lib/catalog';

function getFeaturedPrice(product) {
  const prices = product?.packaging?.map((pack) => pack.price).filter(Number.isFinite) || [];
  if (!prices.length) return null;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? `₹${low}` : `₹${low} – ₹${high}`;
}

export default function NavMegaMenu({ menu, featuredProduct, products = [], kind }) {
  const isNamkeen = kind === 'namkeen';
  const pathname = usePathname();
  const [highlightedProduct, setHighlightedProduct] = useState(null);
  const activeProduct = highlightedProduct || featuredProduct;
  const findProduct = (category, item) => products.find((product) => product.categorySlug === category.slug
    && product.category === (isNamkeen ? 'Namkeen' : 'Sweets')
    && product.name?.trim().toLowerCase() === item.trim().toLowerCase());
  const productHref = (category, item) => {
    const liveProduct = findProduct(category, item);
    if (liveProduct) return `/products/${liveProduct.slug}`;
    return `/products/${isNamkeen ? getNamkeenProductSlug(item) : getCategoryProductSlug(category, item)}`;
  };
  const categoryHref = (category) => isNamkeen ? `/namkeen/${category.slug}` : `/sweets/${category.slug}`;

  const collectionHref = isNamkeen ? '/namkeen' : '/sweets';

  return <div className={`sweet-nav${isNamkeen ? ' namkeen-nav' : ''}`} onMouseLeave={(event) => { const dropdown = event.currentTarget.querySelector('details'); if (dropdown) dropdown.open = false; setHighlightedProduct(null); }}>
    <Link className="sweet-nav-link" href={collectionHref}>{isNamkeen ? 'Namkeen' : 'Sweets'}</Link>
    <details className="sweet-nav-dropdown">
    <summary aria-label={`Open ${isNamkeen ? 'namkeen' : 'sweets'} menu`}><span>⌄</span></summary>
    <div className="sweet-mega-menu">
      <p className="mega-intro">{menu.intro}</p>
      <Link className="mega-all-link" href={collectionHref}>{isNamkeen ? 'Browse all namkeen' : 'Browse all sweets'} <span>↗</span></Link>
      <div className="mega-menu-content">
        <div className={`mega-category-grid${isNamkeen ? ' mega-category-grid-single' : ''}`}>
          {menu.categories.map((category) => {
            const liveCategoryProducts = products.filter((product) => product.categorySlug === category.slug && product.category === (isNamkeen ? 'Namkeen' : 'Sweets'));
            const items = [...new Set([...category.items, ...liveCategoryProducts.map((product) => product.name)])];
            return <section className="mega-category" key={category.slug}>
            <h2><Link className={pathname === categoryHref(category) ? 'active' : ''} aria-current={pathname === categoryHref(category) ? 'page' : undefined} href={categoryHref(category)}>{category.name}</Link></h2>
            <ul>{items.map((item) => <li key={item}><Link href={productHref(category, item)} onMouseEnter={() => setHighlightedProduct(findProduct(category, item) || null)} onFocus={() => setHighlightedProduct(findProduct(category, item) || null)}>{item}</Link></li>)}</ul>
            <Link className="mega-more" href={categoryHref(category)}>{menu.moreLabel}</Link>
          </section>;
          })}
        </div>
        {activeProduct && <Link className="mega-featured" href={`/products/${activeProduct.slug}`}>
          <span className={`mega-featured-art art-${activeProduct.art}`}>{activeProduct.imageUrl ? <img src={activeProduct.imageUrl} alt={activeProduct.name} /> : <span className="product-plate"><i>✺ ✿ ◆</i></span>}</span>
          <span className="mega-featured-label">{menu.featuredLabel}</span>
          <b>{activeProduct.name}</b>
          <span className="mega-featured-category">{activeProduct.category}</span>
          {getFeaturedPrice(activeProduct) && <span className="mega-featured-price">{getFeaturedPrice(activeProduct)}</span>}
        </Link>}
      </div>
    </div>
    </details>
  </div>;
}
