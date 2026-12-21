import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-branding">
          <Link className="wordmark footer-wordmark" href="/#home" aria-label="Bhavana Sweets home">
            <span className="wordmark-stamp">B</span>
            <span className="wordmark-text">BHAVANA<small>SWEETS &amp; NAMAKEEN</small></span>
          </Link>
          <p>Good things are made to be shared.<br />Find your next favourite in Nerul.</p>
        </div>
        <div className="footer-column"><h3>EXPLORE</h3><Link href="/#categories">Best sellers</Link><Link href="/#sweets">Sweets &amp; more</Link><Link href="/about">Our story</Link></div>
        <div className="footer-column"><h3>VISIT</h3><Link href="/#visit">Find our shop</Link><Link href="/contact">Contact us</Link><a href="https://www.google.com/maps/search/?api=1&query=Bhavana+Sweets+%26+Namakeen%2C+Sector+20%2C+Nerul%2C+Navi+Mumbai">Get directions</a><a href="tel:+919004121413">Call the shop</a></div>
        <div className="footer-callout"><span>COME ON OVER</span><b>We’re in<br /><em>Nerul.</em></b><Link href="/#visit">See you soon ↗</Link></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Bhavana Sweets &amp; Namakeen</span><span>NERUL · NAVI MUMBAI</span><Link href="/#home">Back to top ↑</Link></div>
    </footer>
  );
}
