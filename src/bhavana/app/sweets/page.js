import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import CategoryProductGrid from '../components/CategoryProductGrid';
import sweetMenu from '../../data/sweet-categories.json';
import { getLiveProducts } from '../../lib/live-catalog';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'All Sweets | Bhavana Sweets & Namakeen',
  description: 'Browse the current sweets available at Bhavana Sweets.',
};

export default async function AllSweetsPage() {
  const sweets = await getLiveProducts('sweets');

  return <main className="category-page">
    <SiteHeader />
    <section className="product-banner category-banner"><div className="banner-ornaments" aria-hidden="true">✳　✿　✳　✿　✳　✿　✳</div><h1>All Sweets</h1><div className="banner-breadcrumb"><Link href="/">Home</Link><span>›</span><b>Sweets</b></div></section>
    <section className="category-listing section-wrap"><CategoryProductGrid products={sweets} allProducts={sweets} categoryName="Sweets" filterCategories={sweetMenu.categories} /></section>
    <SiteFooter />
  </main>;
}
