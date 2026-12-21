'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import sweetMenu from '../../data/sweet-categories.json';

export default function CategoryProductGrid({ products, allProducts, categoryName, filterCategories = sweetMenu.categories, showSubcategoryFilter = true, parentLabel, parentHref }) {
  const subcategories = useMemo(() => [...new Set([
    ...filterCategories.map((category) => category.name),
    ...allProducts.map((product) => product.tag).filter(Boolean),
  ])], [filterCategories, allProducts]);
  const shelfLifeOptions = useMemo(() => [...new Set([
    ...allProducts.map((product) => product.shelfLife).filter((value) => value && value !== 'Ask in store'),
  ])], [allProducts]);
  const priceValues = allProducts.flatMap((product) => product.packaging.map((pack) => pack.price));
  const minPrice = priceValues.length ? Math.min(...priceValues) : 0;
  const maxPrice = priceValues.length ? Math.max(...priceValues) : 0;
  const [subcategory, setSubcategory] = useState('all');
  const [shelfLife, setShelfLife] = useState('all');
  const [priceLimit, setPriceLimit] = useState(maxPrice);
  const categorySelection = subcategory === 'all'
    ? products
    : allProducts.filter((product) => product.tag === subcategory);
  const filtered = categorySelection.filter((product) => {
    const lowestPrice = product.packaging.length ? Math.min(...product.packaging.map((pack) => pack.price)) : null;
    return (shelfLife === 'all' || product.shelfLife === shelfLife)
      && (maxPrice === 0 || lowestPrice === null || lowestPrice <= priceLimit);
  });

  return <>
    <div className="category-listing-toolbar">
      <p className="category-breadcrumb"><Link href="/">Home</Link>{parentLabel && <><span>/</span><Link href={parentHref}>{parentLabel}</Link></>}<span>/</span><b>{categoryName}</b></p>
      <div className={`category-filters${showSubcategoryFilter ? '' : ' category-filters-no-subcategory'}`}>
        {showSubcategoryFilter && <label>Filter By<select value={subcategory} onChange={(event) => setSubcategory(event.target.value)}><option value="all">All Categories</option>{subcategories.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>}
        <label>Shelf Life<select value={shelfLife} onChange={(event) => setShelfLife(event.target.value)}><option value="all">Any Shelf Life</option>{shelfLifeOptions.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
        <label className="price-filter"><span className="price-filter-heading">Price range <b>{maxPrice ? `₹ ${priceLimit}` : 'Ask in store'}</b></span><input aria-label="Maximum price" type="range" min={minPrice} max={maxPrice || 1} value={priceLimit} disabled={!maxPrice} onChange={(event) => setPriceLimit(Number(event.target.value))}/><span className="price-range-labels"><small>{maxPrice ? `₹ ${minPrice}` : 'Prices confirmed in store'}</small><small>{maxPrice ? `₹ ${maxPrice}` : ''}</small></span></label>
      </div>
    </div>
    {filtered.length ? <div className="product-grid category-product-grid">{filtered.map((product) => <ProductCard product={product} key={product.slug} />)}</div> : <p className="category-empty">No products match these filters.</p>}
  </>;
}
