'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store/StoreProvider';
import fetchApi from '../../../../services/fetchApi';
import sweetMenu from '../../data/sweet-categories.json';
import namkeenMenu from '../../data/namkeen-categories.json';
import NavMegaMenu from './NavMegaMenu';
import CustomerAuthModal from './CustomerAuthModal';

const api = new fetchApi();

export default function SiteHeader({ activePage }) {
  const { cartCount, cartTotal, wishlistCount, auth, saveAuth } = useStore();
  const pathname = usePathname();
  const [navigation, setNavigation] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);
  const catalogProducts = navigation ? [...navigation.sweets.products, ...navigation.namkeen.products] : [];

  useEffect(() => {
    let active = true;
    api.GetBhavanaNavigation()
      .then((response) => response.ok ? response.json() : null)
      .then((result) => { if (active && result?.data?.sweets && result?.data?.namkeen) setNavigation(result.data); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!accountOpen) return undefined;
    function closeOnOutsideClick(event) {
      if (!accountMenuRef.current?.contains(event.target)) setAccountOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setAccountOpen(false);
    }
    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [accountOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  const liveFeaturedSweet = navigation?.sweets.products[0];
  const liveFeaturedNamkeen = navigation?.namkeen.products[0];
  const sweetMenuData = navigation ? { ...sweetMenu, categories: navigation.sweets.categories } : sweetMenu;
  const namkeenMenuData = navigation ? { ...namkeenMenu, categories: navigation.namkeen.categories } : namkeenMenu;

  return (
    <>
      <div className="announcement"><span>GOOD THINGS ARE MADE TO BE SHARED</span><span className="announcement-location">NERUL, NAVI MUMBAI <i>✳</i></span></div>
      <header className="site-header">
        <Link className="wordmark" href="/#home" aria-label="Bhavana Sweets home"><span className="wordmark-stamp">B</span><span className="wordmark-text">BHAVANA<small>SWEETS &amp; NAMAKEEN</small></span></Link>
        <nav id="primary-navigation" className={`main-nav${mobileMenuOpen ? ' is-open' : ''}`} aria-label="Main navigation" onClick={(event) => { if (event.target.closest('a')) setMobileMenuOpen(false); }}><Link href="/#home">Home</Link><NavMegaMenu menu={sweetMenuData} featuredProduct={liveFeaturedSweet} products={catalogProducts} kind="sweet"/><NavMegaMenu menu={namkeenMenuData} featuredProduct={liveFeaturedNamkeen} products={catalogProducts} kind="namkeen"/><Link className={activePage === 'about' ? 'active' : ''} href="/about">About us</Link></nav>
        <div className="header-tools">{auth?.user ? <div className="account-menu-wrap" ref={accountMenuRef}>
            <button className={`account-menu-trigger${accountOpen ? ' is-open' : ''}`} type="button" aria-haspopup="menu" aria-expanded={accountOpen} onClick={() => setAccountOpen((open) => !open)}>
              <span className="account-avatar" aria-hidden="true">{auth.user.name?.trim()?.charAt(0)?.toUpperCase() || 'A'}</span><span>Hi, {auth.user.name.split(' ')[0]}</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" /></svg>
            </button>
            {accountOpen && <div className="account-dropdown" role="menu">
              <div className="account-dropdown-user"><strong>{auth.user.name}</strong><span>{auth.user.phone}</span></div>
              <Link href="/account#profile" role="menuitem" onClick={() => setAccountOpen(false)}>My profile</Link>
              <Link href="/account#orders" role="menuitem" onClick={() => setAccountOpen(false)}>My orders</Link>
              <Link href="/account/addresses" role="menuitem" onClick={() => setAccountOpen(false)}>Delivery addresses</Link>
              <button type="button" role="menuitem" onClick={() => { saveAuth(null); setAccountOpen(false); }}>Logout</button>
            </div>}
          </div> : <button className={`header-account-link${activePage === 'account' ? ' active' : ''}`} type="button" onClick={() => setLoginOpen(true)}>Login</button>}<Link className={`header-action${activePage === 'contact' ? ' active' : ''}`} href="/contact">Contact us <span>↗</span></Link>
          <Link className="header-count" href="/wishlist" aria-label={`${wishlistCount} items in wishlist`} title="Wishlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.7c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" /></svg><span className="count-badge">{wishlistCount}</span></Link>
          <Link className="header-cart" href="/cart" aria-label={`${cartCount} items in cart`} title={cartTotal === null ? 'Some cart items need price confirmation' : 'Cart'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.5L22 8H6" /><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg><span>{cartCount} · {cartTotal === null ? '—' : `₹${cartTotal}`}</span></Link>
        </div>
        <button
          className={`mobile-nav-toggle${mobileMenuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
      </header>
      {loginOpen && <CustomerAuthModal onClose={() => setLoginOpen(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setLoginOpen(false); }} />}
    </>
  );
}
