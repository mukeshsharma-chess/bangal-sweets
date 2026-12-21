import { NextResponse } from 'next/server';
import { getAllLiveProducts } from '@/bhavana/lib/live-catalog';
import { backendApiUrl } from '@/bhavana/lib/backend-api';

export const dynamic = 'force-dynamic';

async function getCategories(type) {
  try {
    const response = await fetch(backendApiUrl(`${type}/categories`), { cache: 'no-store' });
    if (!response.ok) return [];
    const result = await response.json();
    return Array.isArray(result.data) ? result.data : [];
  } catch {
    return [];
  }
}

export async function GET() {
  const [sweetCategories, namkeenCategories, products] = await Promise.all([
    getCategories('sweets'),
    getCategories('namkeen'),
    getAllLiveProducts(),
  ]);

  const sweets = products.filter((product) => product.category === 'Sweets');
  const namkeen = products.filter((product) => product.category === 'Namkeen');
  const withLiveItems = (categories, categoryProducts) => categories.map((category) => ({
    ...category,
    items: [...new Set(categoryProducts.filter((product) => product.categorySlug === category.slug).map((product) => product.name))],
  }));

  return NextResponse.json({
    data: {
      sweets: { categories: withLiveItems(sweetCategories, sweets), products: sweets },
      namkeen: { categories: withLiveItems(namkeenCategories, namkeen), products: namkeen },
    },
  }, { headers: { 'Cache-Control': 'no-store' } });
}
