import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';

const shopDirections = 'https://www.google.com/maps/search/?api=1&query=Bhavana+Sweets+%26+Namakeen%2C+Sector+20%2C+Nerul%2C+Navi+Mumbai';

export const metadata = {
  title: 'About Us | Bhavana Sweets & Namakeen',
  description: 'Get to know Bhavana Sweets & Namakeen, your neighbourhood sweet shop in Nerul, Navi Mumbai.',
};

export default function AboutPage() {
  return <main className="about-page">
    <SiteHeader activePage="about" />

    <section className="about-store-hero">
      <div className="about-flourish about-flourish-left" aria-hidden="true">✿</div>
      <div className="about-store-copy">
        <span className="about-eyebrow">A LITTLE JOY IN NERUL</span>
        <h1>Good things<br />are made to <em>share.</em></h1>
        <p>Welcome to Bhavana Sweets &amp; Namakeen, your neighbourhood stop for something sweet, something savoury, and a little something for the people you love.</p>
        <a className="about-button" href={shopDirections} target="_blank" rel="noreferrer">Visit our shop <span>↗</span></a>
      </div>
      <div className="about-store-visual" role="img" aria-label="Illustration of the Bhavana Sweets neighbourhood shop">
        <div className="store-sun"></div><div className="store-sign"><span className="store-sign-seal">B</span><b>BHAVANA</b><small>SWEETS &amp; NAMAKEEN</small></div>
        <div className="store-awning"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div className="store-front"><div className="store-window window-left"><span>✿　✦　✿</span><small>A LITTLE<br />MITHAAS</small></div><div className="store-door"><span>WELCOME</span><b>↗</b></div><div className="store-window window-right"><span>❋　✿　❋</span><small>SOMETHING<br />SAVOURY</small></div></div>
        <div className="store-step"></div><span className="store-leaf leaf-one">❧</span><span className="store-leaf leaf-two">❧</span>
      </div>
      <div className="about-location-chip"><span>⌖</span><div><b>Come say hello</b><small>Sector 20, Nerul · Navi Mumbai</small></div></div>
    </section>

    <section className="about-who about-section">
      <div className="about-shop-scene" role="img" aria-label="Illustration of a sweet shop counter">
        <div className="shop-scene-lights"><i></i><i></i><i></i></div><div className="shop-scene-shelves"><span>✿</span><span>✦</span><span>❋</span><span>◆</span><span>✿</span><span>✦</span></div><div className="shop-counter"><div>BHAVANA <small>A LITTLE TASTE OF HAPPINESS</small></div><span></span></div><div className="shop-floor"></div><b className="scene-note">MADE FOR SHARING</b>
      </div>
      <div className="about-copy">
        <span className="about-eyebrow">A NEIGHBOURHOOD SWEET SHOP</span>
        <h2>Who we <em>are.</em></h2>
        <p>Bhavana Sweets &amp; Namakeen brings together the little things that make a day feel special: a favourite mithai, a savoury bite with chai, or a box to take along when you visit someone.</p>
        <p>We’re here in Nerul, Navi Mumbai, with a welcoming shop and a selection made for everyday cravings, family get-togethers, and festive moments.</p>
        <div className="about-signoff"><span>BHAVANA SWEETS &amp; NAMAKEEN</span><i>Good things are made to be shared.</i></div>
      </div>
    </section>

    <section className="about-story about-section">
      <div className="about-copy">
        <span className="about-eyebrow">A STORY STILL BEING SHARED</span>
        <h2>Our <em>story.</em></h2>
        <p>Every sweet shop has a simple beginning: someone brings home a treat, opens the box, and gathers everyone around. That feeling is at the heart of Bhavana.</p>
        <p>From traditional sweets to familiar namkeen favourites, we bring a little variety together in one place. We’re glad to be part of the visits, celebrations, and chai breaks that make up everyday life in our neighbourhood.</p>
        <a className="about-text-link" href={shopDirections} target="_blank" rel="noreferrer">Find us in Nerul <span>↗</span></a>
      </div>
      <div className="about-sharing-art" aria-label="Decorative illustration of a sweets box ready to share" role="img">
        <div className="sharing-spark spark-a">✳</div><div className="sharing-spark spark-b">✿</div><div className="about-sweet-box"><div className="about-box-lid"><span>BHAVANA</span><b>✿</b><small>MADE TO SHARE</small></div><div className="about-box-base"><i>✺</i><i>✦</i><i>❋</i><i>◆</i><i>✿</i><i>✺</i></div><div className="about-box-ribbon"></div></div><span className="sharing-caption">A LITTLE BOX. A LOT OF JOY.</span>
      </div>
    </section>

    <section className="about-values-band">
      <div className="about-values-heading"><span className="about-eyebrow">THE BHAVANA WAY</span><h2>Made for the moments<br />that bring us <em>together.</em></h2></div>
      <div className="about-values-grid"><article><span>01</span><i>✿</i><h3>A little variety</h3><p>Sweets and savoury favourites, together under one roof.</p></article><article><span>02</span><i>✳</i><h3>Made to be shared</h3><p>Something to bring along, pass around, and enjoy together.</p></article><article><span>03</span><i>⌖</i><h3>Close to home</h3><p>A friendly neighbourhood shop in Nerul, Navi Mumbai.</p></article></div>
    </section>

    <section className="about-visit about-section">
      <div className="about-visit-card"><span className="visit-pin">⌖</span><span className="about-eyebrow">YOUR NEIGHBOURHOOD SHOP</span><h2>Come by for<br /><em>a little joy.</em></h2><p>Find us in Sector 20, Nerul East. We’d love to help you pick something lovely to take home.</p><a className="about-button" href={shopDirections} target="_blank" rel="noreferrer">Get directions <span>↗</span></a></div>
      <div className="about-map-art" aria-label="Decorative map illustration showing Nerul" role="img"><div className="map-road road-one"></div><div className="map-road road-two"></div><div className="map-road road-three"></div><div className="map-block block-one"></div><div className="map-block block-two"></div><div className="map-block block-three"></div><div className="map-pin-large">⌖</div><span className="map-label">NERUL<br /><small>NAVI MUMBAI</small></span><span className="map-compass">N<br />✳</span></div>
    </section>

    <SiteFooter />
  </main>;
}
