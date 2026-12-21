import Link from 'next/link';
import { notFound } from 'next/navigation';
import namkeenMenu from '../../../data/namkeen-categories.json';
import { getNamkeenCategory } from '../../../lib/catalog';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import CategoryProductGrid from '../../components/CategoryProductGrid';
import { getLiveProducts } from '../../../lib/live-catalog';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return namkeenMenu.categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getNamkeenCategory(slug);
  return { title: category ? `${category.name} Namkeen | Bhavana Sweets & Namakeen` : 'Namkeen | Bhavana Sweets & Namakeen' };
}

export default async function NamkeenCategoryPage({ params }) {
  const { slug } = await params;
  const category = getNamkeenCategory(slug);
  if (!category) notFound();
  const liveNamkeen = await getLiveProducts('namkeen');
  const products = liveNamkeen.filter((product) => product.categorySlug === slug);

  return <main className="category-page">
    <SiteHeader />
    <section className="product-banner category-banner"><div className="banner-ornaments" aria-hidden="true">✳　✿　✳　✿　✳　✿　✳</div><h1>{category.name}</h1><div className="banner-breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/namkeen">Namkeen</Link><span>›</span><b>{category.name}</b></div></section>
    <section className="category-listing section-wrap"><CategoryProductGrid products={products} allProducts={liveNamkeen} categoryName={category.name} filterCategories={namkeenMenu.categories} showSubcategoryFilter={false} parentLabel="Namkeen" parentHref="/namkeen" /></section>
    <SiteFooter />
  </main>;
}
