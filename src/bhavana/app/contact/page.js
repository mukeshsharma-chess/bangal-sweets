import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import ContactForm from '../components/ContactForm';

const shopAddress = 'Shop 2, 3 & 4, Plot B 2, Sector 20, Nerul, Navi Mumbai, Maharashtra 400706';
const mapQuery = encodeURIComponent(`Bhavana Sweets & Namakeen, ${shopAddress}`);
const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

export const metadata = {
  title: 'Contact Us | Bhavana Sweets & Namakeen',
  description: 'Contact Bhavana Sweets & Namakeen or find our shop in Sector 20, Nerul, Navi Mumbai.',
};

export default function ContactPage() {
  return <main className="contact-page">
    <SiteHeader activePage="contact" />

    <section className="contact-map-section" aria-label="Find Bhavana Sweets & Namakeen">
      <iframe
        className="contact-map"
        title="Map showing Bhavana Sweets & Namakeen in Nerul, Navi Mumbai"
        src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="map-shop-card"><span className="map-shop-icon">⌖</span><div><b>Bhavana Sweets &amp; Namakeen</b><p>{shopAddress}</p></div><Link href={directionsUrl} target="_blank">Open in Maps <span>↗</span></Link></div>
    </section>

    <section className="contact-content section-wrap">
      <div className="contact-form-column">
        <div className="contact-section-heading"><h1>Send us a message</h1><span></span></div>
        <p className="contact-intro">Have a question or looking for something special? Send us a message and we’ll be happy to help.</p>
        <ContactForm />
      </div>

      <aside className="contact-info-column">
        <div className="contact-section-heading"><h2>Reach out to us</h2><span></span></div>
        <p className="contact-intro">We’re here for questions about our sweets, namkeen, and visiting the shop. Call or WhatsApp us and we’ll get back to you.</p>
        <div className="contact-details-grid">
          <a className="contact-detail" href="tel:+919004121413"><span className="contact-detail-icon">☎</span><span><b>Call the shop</b><small>+91 90041 21413</small></span></a>
          <a className="contact-detail" href="https://wa.me/919004121413" target="_blank" rel="noreferrer"><span className="contact-detail-icon">◉</span><span><b>WhatsApp</b><small>Send us a message</small></span></a>
          <a className="contact-detail contact-address" href={directionsUrl} target="_blank" rel="noreferrer"><span className="contact-detail-icon">⌖</span><span><b>Visit our shop</b><small>{shopAddress}</small></span></a>
          <div className="contact-detail"><span className="contact-detail-icon">✿</span><span><b>Shop with us</b><small>Drop by in Nerul and explore the selection.</small></span></div>
        </div>
        <div className="contact-help-note"><b>How can we help?</b><p>For a quick response, call or WhatsApp us directly. For directions, use the map above.</p></div>
      </aside>
    </section>

    <SiteFooter />
  </main>;
}
