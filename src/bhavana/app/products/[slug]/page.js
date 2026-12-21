import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import ProductCard from '../../components/ProductCard';
import RecentlyViewed from '../../components/RecentlyViewed';
import ProductReviews from '../../components/ProductReviews';
import PurchasePanel from '../../components/PurchasePanel';
import ShareActions from '../../components/ShareActions';
import { getLiveProductBySlug, getAllLiveProducts } from '../../../lib/live-catalog';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getLiveProductBySlug(slug);
  if (!product) return { title: 'Product not found | Bhavana Sweets & Namakeen' };
  return {
    title: `${product.name} | Bhavana Sweets & Namakeen`,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [liveProduct, liveCatalog] = await Promise.all([getLiveProductBySlug(slug), getAllLiveProducts()]);
  const product = liveProduct;
  if (!product) notFound();

  const sameTopLevelCategory = (item) => item.slug !== slug && item.category === product.category;
  const sameSubcategory = (item) => {
    if (!sameTopLevelCategory(item)) return false;
    if (product.categorySlug && item.categorySlug) return item.categorySlug === product.categorySlug;
    return Boolean(product.tag && item.tag && item.tag.toLowerCase() === product.tag.toLowerCase());
  };
  const randomize = (items) => [...items].sort(() => Math.random() - 0.5);
  const specificMatches = liveCatalog.filter(sameSubcategory);
  const broadMatches = liveCatalog.filter(sameTopLevelCategory);
  const relatedProducts = randomize(specificMatches.length >= 4 ? specificMatches : broadMatches).slice(0, 6);

  return (
    <main className="product-page">
      <SiteHeader />
      <section className="product-banner"><div className="banner-ornaments" aria-hidden="true">✳　✿　✳　✿　✳　✿　✳</div><h1>{product.name}{product.tag ? ` – ${product.tag}` : ''}</h1><div className="banner-breadcrumb"><Link href="/">Home</Link><span>›</span><Link href="/#categories">{product.category}</Link><span>›</span><b>{product.name}</b></div></section>

      <section className="product-detail section-wrap">
        <div className="product-gallery"><div className={`main-product-image product-image-${product.art}`} role="img" aria-label={`${product.name} product image`}>{product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="storefront-product-photo" /> : <><div className="image-ribbon">BHAVANA <span>✳</span></div><div className="serving-tray"><div className="tray-inner"><span className="silver-leaf leaf-a"></span><span className="silver-leaf leaf-b"></span><span className="laddoo-ball ball-one"></span><span className="laddoo-ball ball-two"></span><span className="laddoo-ball ball-three"></span><span className="laddoo-ball ball-four"></span></div></div><span className="image-caption">A LITTLE MITHAAS, MADE TO SHARE</span></>}</div><div className="product-thumbnails" aria-hidden="true">{(product.gallery || ['main', 'closeup', 'packaging']).map((view, index) => <span className={`thumbnail${index === 0 ? ' active' : ''}`} key={view}>{view === 'packaging' ? <span className="mini-gift">✿</span> : <span className={`mini-laddoo${view === 'closeup' ? ' second' : ''}`}></span>}</span>)}</div></div>
        <div className="product-information"><div className="product-crumb"><Link href="/">Home</Link><span>/</span><Link href="/#categories">{product.category}</Link>{product.tag && <><span>/</span><b>{product.tag}</b></>}<span>/</span><b>{product.name}</b></div><p className="product-kicker">BHAVANA SWEETS · {product.tag?.toUpperCase() || product.category.toUpperCase()}</p><h2>{product.name}</h2><p className="product-subtitle">{product.shortDescription}</p><PurchasePanel product={product} /><div className="product-description"><p>{product.description}</p><dl className="product-meta">{product.sku && <div><dt>SKU</dt><dd>{product.sku}</dd></div>}<div><dt>Category</dt><dd>{product.category}</dd></div>{product.tag && <div><dt>Tag</dt><dd>{product.tag}</dd></div>}<div><dt>Shelf life</dt><dd>{product.shelfLife}</dd></div></dl><ShareActions /></div></div>
      </section>

      <section className="related-section section-wrap"><div className="related-heading"><h2>Related <em>products</em></h2><p>A few more treats to explore</p></div><div className="related-grid">{relatedProducts.map((item) => <ProductCard product={item} compact key={item.slug} />)}</div></section>
      <RecentlyViewed currentProduct={product} liveProducts={liveCatalog} />
      <ProductReviews product={product} />
      <SiteFooter />
    </main>
  );
}
