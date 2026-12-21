'use client';

import { useEffect, useState } from 'react';
import ProductCard from './ProductCard';

const STORAGE_KEY = 'bhavana-recently-viewed-products';
const MAX_STORED_PRODUCTS = 7;

export default function RecentlyViewed({ currentProduct, liveProducts }) {
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    let storedSlugs = [];
    try {
      const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(parsed)) storedSlugs = parsed.filter((slug) => typeof slug === 'string');
    } catch {
      storedSlugs = [];
    }

    const liveBySlug = new Map(liveProducts.map((product) => [product.slug, product]));
    setRecentProducts(storedSlugs
      .filter((slug) => slug !== currentProduct.slug)
      .map((slug) => liveBySlug.get(slug))
      .filter(Boolean)
      .slice(0, 6));

    if (liveBySlug.has(currentProduct.slug)) {
      const nextSlugs = [currentProduct.slug, ...storedSlugs.filter((slug) => slug !== currentProduct.slug)]
        .filter((slug) => liveBySlug.has(slug))
        .slice(0, MAX_STORED_PRODUCTS);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSlugs));
      } catch {
        // Keep PDP rendering available if browser storage is disabled or full.
      }
    }
  }, [currentProduct.slug, liveProducts]);

  if (!recentProducts.length) return null;

  return (
    <section className="recent-section section-wrap">
      <div className="related-heading"><h2>Recently <em>viewed</em></h2><p>Keep exploring the sweet side</p></div>
      <div className="recent-grid">{recentProducts.map((item) => <ProductCard product={item} compact key={item.slug} />)}</div>
    </section>
  );
}
