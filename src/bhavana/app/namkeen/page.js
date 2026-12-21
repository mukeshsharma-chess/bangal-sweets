import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import CategoryProductGrid from '../components/CategoryProductGrid';
import namkeenMenu from '../../data/namkeen-categories.json';
import { getLiveProducts } from '../../lib/live-catalog';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'All Namkeen | Bhavana Sweets & Namakeen',
  description: 'Browse the current namkeen available at Bhavana Sweets.',
};

export default async function AllNamkeenPage() {
  const namkeen = await getLiveProducts('namkeen');

  return <main className="category-page">
    <SiteHeader />
    <section className="product-banner category-banner"><div className="banner-ornaments" aria-hidden="true">✳　✿　✳　✿　✳　✿　✳</div><h1>All Namkeen</h1><div className="banner-breadcrumb"><Link href="/">Home</Link><span>›</span><b>Namkeen</b></div></section>
    <section className="category-listing section-wrap"><CategoryProductGrid products={namkeen} allProducts={namkeen} categoryName="Namkeen" filterCategories={namkeenMenu.categories} /></section>
    <SiteFooter />
  </main>;
}
