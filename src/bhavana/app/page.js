import Link from 'next/link';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import ProductCard from './components/ProductCard';
import { getAllLiveProducts } from '../lib/live-catalog';
import { getPublishedTestimonials } from '../lib/testimonials';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [liveProducts, testimonials] = await Promise.all([getAllLiveProducts(), getPublishedTestimonials()]);
  const sweetProducts = liveProducts.filter((product) => product.category === 'Sweets');
  const namkeenProducts = liveProducts.filter((product) => product.category === 'Namkeen');
  const bestSellers = liveProducts.filter((product) => product.bestSeller).slice(0, 8);
  const moreSweets = liveProducts.filter((product) => !product.bestSeller).slice(0, 10);
  const featuredProduct = bestSellers[0] || liveProducts[0];

  return (
    <main>
      <SiteHeader />

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="kicker"><span></span> A LITTLE TASTE OF HAPPINESS</div>
          <h1>Made for<br />the <em>sweet</em><br />moments.</h1>
          <p>From a treat for yourself to something special for the whole family, there’s always a reason to bring home a little Bhavana.</p>
          <div className="hero-buttons">
            <a className="primary-button" href="#categories">Explore our treats <span>↗</span></a>
            <a className="underlined-link" href="#visit">Find our shop <span>↓</span></a>
          </div>
          <div className="local-love"><span className="local-stars">★★★★★</span><span>A neighbourhood favourite in Nerul</span></div>
        </div>

        <div className="hero-visual" role="img" aria-label="Illustration of a festive box of Indian sweets">
          <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
          <div className="hero-stamp">A BOX<br />OF JOY <span>✳</span></div>
          <div className="sweets-box">
            <div className="box-rim"><div className="box-grid">
              <span className="bite bite-ladoo">✺</span><span className="bite bite-peda">✿</span><span className="bite bite-kaju">◆</span>
              <span className="bite bite-barfi">✦</span><span className="bite bite-ladoo second">✺</span><span className="bite bite-peda second">✿</span>
              <span className="bite bite-kaju second">◆</span><span className="bite bite-barfi second">✦</span><span className="bite bite-peda third">✿</span>
            </div></div>
            <div className="box-band"><span>BHAVANA</span><small>MADE WITH LOVE</small></div>
          </div>
          <span className="hero-flower flower-one">✿</span><span className="hero-flower flower-two">✳</span>
          <span className="hero-leaf">❧</span>
          <div className="hero-caption"><span>01 / 03</span><i></i><span>THE JOY OF SHARING</span></div>
        </div>
      </section>

      <div className="ribbon"><div>FRESHLY PICKED FOR YOUR HAPPY MOMENTS <b>✳</b> A LITTLE SWEET, A LITTLE SAVOURY <b>✳</b> FRESHLY PICKED FOR YOUR HAPPY MOMENTS <b>✳</b></div></div>

      <section className="catalog section-wrap" id="categories">
        <div className="catalog-heading"><div className="kicker"><span></span> A FEW CROWD FAVOURITES</div><h2>Best <em>sellers.</em></h2><div className="heading-ornament">◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇</div><p>A little something sweet, a little something savoury. Ask in store about today’s selection.</p></div>
        {bestSellers.length ? <div className="product-grid">{bestSellers.map((product) => <ProductCard product={product} key={product.slug} />)}</div> : <p className="category-empty">No best sellers are available yet.</p>}
      </section>

      <section className="sharing" id="story">
        <div className="sharing-inner section-wrap">
          <div className="sharing-art" aria-hidden="true"><div className="sharing-sun"></div><div className="gift-box"><span>WITH LOVE</span><b>✳</b></div><span className="sharing-doodle">♡</span><span className="gift-mini">A LITTLE<br />MITHAAS</span></div>
          <div className="sharing-copy"><div className="kicker light-kicker"><span></span> FOR THE BIG DAYS &amp; THE LITTLE ONES</div><h2>Make every<br />gathering a<br /><em>celebration.</em></h2><p>Some moments call for a little something extra. Bring home a selection of sweets and savoury treats to share with family, friends, and everyone around your table.</p><a className="cream-button" href="tel:+919004121413">Ask about gifting <span>↗</span></a></div>
        </div>
      </section>

      <section className="more-sweets" id="sweets">
        <div className="more-sweets-inner section-wrap">
          <div className="catalog-heading"><div className="kicker"><span></span> A LITTLE MORE TO LOVE</div><h2>Sweets <em>&amp; more.</em></h2><div className="heading-ornament">◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇</div><p>Explore the sweet and savoury side of Bhavana. Our selection may vary through the day.</p></div>
          {moreSweets.length ? <div className="more-grid">{moreSweets.map((product) => <ProductCard product={product} compact key={product.slug} />)}</div> : <p className="category-empty">No products are available yet.</p>}
        </div>
      </section>

      {featuredProduct && <section className="featured-treat">
        <div className="featured-inner section-wrap"><div className={`feature-visual product-image-${featuredProduct.art}`} aria-hidden="true">{featuredProduct.imageUrl ? <img className="spotlight-product-photo" src={featuredProduct.imageUrl} alt="" /> : <><div className="feature-slab"><span>BHAVANA</span><b>✳</b><i>SHARE THE JOY</i></div><span className="feature-flower">✿</span></>}</div><div className="feature-copy"><div className="kicker"><span></span> A LITTLE SPOTLIGHT</div><h2>{featuredProduct.name}<br /><em>made to share.</em></h2><p>{featuredProduct.shortDescription}</p><div className="feature-facts"><div><b>01</b><span>Choose a favourite</span></div><div><b>02</b><span>Pick a little variety</span></div><div><b>03</b><span>Share the moment</span></div></div><Link className="primary-button" href={`/products/${featuredProduct.slug}`}>View product <span>↗</span></Link></div></div>
      </section>}

      <section className="choose section-wrap"><div className="catalog-heading"><div className="kicker"><span></span> TWO SIDES OF A GOOD TIME</div><h2>Sweet or <em>savoury?</em></h2><div className="heading-ornament">◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇</div><p>Explore the products currently listed in each collection.</p></div><div className="choose-grid">
        {[{ title: 'Sweets', mood: 'In a sweet mood', products: sweetProducts, href: '/sweets', icon: '✿', iconClass: 'sweet-icon' }, { title: 'Namkeen', mood: 'In a savoury mood', products: namkeenProducts, href: '/namkeen', icon: '❋', iconClass: 'savoury-icon' }].map((collection) => {
          const imageProduct = collection.products.find((product) => product.imageUrl);
          return <article key={collection.title}>
            <span className={`choose-icon ${collection.iconClass}`}>{imageProduct ? <img src={imageProduct.imageUrl} alt="" /> : collection.icon}</span>
            <div><h3>{collection.mood}</h3><p>{collection.products.length ? `${collection.products.length} ${collection.title.toLowerCase()} products currently listed.` : `No ${collection.title.toLowerCase()} products are available right now.`}</p>
              {collection.products.length > 0 && <ul className="choose-product-links">{collection.products.slice(0, 3).map((product) => <li key={product.slug}><Link href={`/products/${product.slug}`}>{product.name}</Link></li>)}</ul>}
              <Link href={collection.href}>Explore {collection.title.toLowerCase()} <b>↗</b></Link>
            </div>
          </article>;
        })}
      </div></section>

      {testimonials.length > 0 && <section className="moments"><div className="section-wrap"><div className="catalog-heading"><div className="kicker"><span></span> CUSTOMER REVIEWS</div><h2>Happiness goes<br /><em>around.</em></h2><div className="heading-ornament">◇ ◆ ◇ ◆ ◇ ◆ ◇ ◆ ◇</div><p>Kind words from Bhavana customers.</p></div><div className="moment-grid">{testimonials.map((review) => <article className="testimonial-card" key={review.id}>
        {review.rating != null && <span className="testimonial-rating" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(Math.max(0, Math.min(5, Number(review.rating))))}{'☆'.repeat(5 - Math.max(0, Math.min(5, Number(review.rating))))}</span>}
        <blockquote>“{review.message}”</blockquote>
        <div className="testimonial-author">{review.image && <img src={review.image} alt="" />}
          <span><b>{review.name}</b>{review.designation && <small>{review.designation}</small>}{review.product && <small>About {review.product}</small>}</span>
        </div>
      </article>)}</div></div></section>}

      <section className="values-strip" aria-label="What makes Bhavana special"><article><span>01</span><h3>Our roots</h3><p>Inspired by the joy of sharing Indian sweets and savoury favourites.</p><b>✿</b></article><article><span>02</span><h3>Our promise</h3><p>A warm welcome and something lovely to take home.</p><b>✳</b></article><article><span>03</span><h3>Our people</h3><p>Here to help you find a treat for every kind of moment.</p><b>❋</b></article><article><span>04</span><h3>Our place</h3><p>Your neighbourhood sweet stop in Nerul, Navi Mumbai.</p><b>✦</b></article></section>

      <section className="visit section-wrap" id="visit">
        <div className="visit-title"><div className="kicker"><span></span> RIGHT AROUND THE CORNER</div><h2>Come by<br />for a <em>little joy.</em></h2></div>
        <div className="visit-details"><p>We’re right here in Sector 20, Nerul East. Stop in and find a new favourite to take home.</p><div className="visit-address"><span className="map-pin">⌖</span><span><b>Bhavana Sweets &amp; Namakeen</b><small>Shop 2, 3 &amp; 4, Plot B 2, Sector 20,<br />Nerul, Navi Mumbai, Maharashtra 400706</small></span></div><div className="visit-links"><a href="https://www.google.com/maps/search/?api=1&query=Bhavana+Sweets+%26+Namakeen%2C+Sector+20%2C+Nerul%2C+Navi+Mumbai">Get directions <span>↗</span></a><a href="tel:+919004121413">+91 90041 21413 <span>↗</span></a></div></div>
      </section>

      <SiteFooter />
    </main>
  );
}
