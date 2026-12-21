import Link from 'next/link';
import { notFound } from 'next/navigation';
import sweetMenu from '../../../data/sweet-categories.json';
import { getSweetCategory } from '../../../lib/catalog';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import CategoryProductGrid from '../../components/CategoryProductGrid';
import { getLiveProducts } from '../../../lib/live-catalog';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return sweetMenu.categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getSweetCategory(slug);
  return { title: category ? `${category.name} | Bhavana Sweets & Namakeen` : 'Sweets | Bhavana Sweets & Namakeen' };
}

export default async function SweetCategoryPage({ params }) {
  const { slug } = await params;
  const category = getSweetCategory(slug);
  if (!category) notFound();
  const liveSweets = await getLiveProducts('sweets');
  const products = liveSweets.filter((product) => product.categorySlug === slug);

  return <main className="category-page">
    <SiteHeader />
    <section className="product-banner category-banner"><div className="banner-ornaments" aria-hidden="true">✳　✿　✳　✿　✳　✿　✳</div><h1>{category.name}</h1><div className="banner-breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/sweets">Sweets</Link><span>›</span><b>{category.name}</b></div></section>
    <section className="category-listing section-wrap"><CategoryProductGrid products={products} allProducts={liveSweets} categoryName={category.name} filterCategories={sweetMenu.categories} showSubcategoryFilter={false} parentLabel="Sweets" parentHref="/sweets" /></section>
    <SiteFooter />
  </main>;
}
