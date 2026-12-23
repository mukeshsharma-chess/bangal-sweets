import { NextResponse } from 'next/server';
import { getLiveProducts } from '@/bhavana/lib/live-catalog';
import { backendApiUrl } from '@/bhavana/lib/backend-api';

export const dynamic = 'force-dynamic';

async function getCategories(type) {
  const endpoint = `/api/${type}/categories`;
  const response = await fetch(backendApiUrl(`${type}/categories`), { cache: 'no-store' });
  if (!response.ok) {
    const error = new Error(`Backend returned HTTP ${response.status} for ${endpoint}.`);
    error.status = response.status;
    error.endpoint = endpoint;
    throw error;
  }
  const result = await response.json();
  if (!Array.isArray(result.data)) {
    const error = new Error(`Backend response for ${endpoint} did not contain a data array.`);
    error.endpoint = endpoint;
    throw error;
  }
  return result.data;
}

function describeFailure(reason) {
  return {
    endpoint: reason?.endpoint || 'catalog backend',
    ...(reason?.status ? { status: reason.status } : {}),
    message: reason?.message || 'The backend request failed.',
    ...(reason?.cause?.code ? { code: reason.cause.code } : {}),
  };
}

export async function GET() {
  const results = await Promise.allSettled([
    getCategories('sweets'),
    getCategories('namkeen'),
    getLiveProducts('sweets', { strict: true }),
    getLiveProducts('namkeen', { strict: true }),
  ]);
  const failures = results.filter((result) => result.status === 'rejected').map((result) => describeFailure(result.reason));
  if (failures.length) {
    console.error('Storefront navigation backend request failed:', failures);
    return NextResponse.json({
      error: 'Navigation data could not be loaded from the catalog backend.',
      failures,
    }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }

  const [sweetCategories, namkeenCategories, sweets, namkeen] = results.map((result) => result.value);

  const liveSweets = sweets.filter((product) => product.category === 'Sweets');
  const liveNamkeen = namkeen.filter((product) => product.category === 'Namkeen');
  const withLiveItems = (categories, categoryProducts) => categories.map((category) => ({
    ...category,
    items: [...new Set(categoryProducts.filter((product) => product.categorySlug === category.slug).map((product) => product.name))],
  }));

  return NextResponse.json({
    data: {
      sweets: { categories: withLiveItems(sweetCategories, liveSweets), products: liveSweets },
      namkeen: { categories: withLiveItems(namkeenCategories, liveNamkeen), products: liveNamkeen },
    },
  }, { headers: { 'Cache-Control': 'no-store' } });
}
