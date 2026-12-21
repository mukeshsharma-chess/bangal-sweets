'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);
const STORAGE_KEY = 'bhavana-store-v1';
const AUTH_STORAGE_KEY = 'bhavana-customer-auth-v1';
const ADDRESS_STORAGE_KEY = 'bhavana-selected-address-v1';

function normalizeCartItems(items) {
  if (!Array.isArray(items)) return [];
  const merged = new Map();
  for (const item of items) {
    if (!item?.slug || item.packId == null) continue;
    const key = `${item.slug}::${String(item.packId)}`;
    const existing = merged.get(key);
    if (existing) existing.quantity = Math.min(50, Number(existing.quantity || 0) + Number(item.quantity || 0));
    else merged.set(key, { ...item, quantity: Math.min(50, Math.max(1, Number(item.quantity) || 1)) });
  }
  return [...merged.values()];
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [auth, setAuth] = useState({ token: '', user: null });
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
      setCart(normalizeCartItems(saved.cart));
      try {
        const savedAuth = JSON.parse(window.localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
        if (savedAuth?.token && savedAuth?.user) {
          setAuth(savedAuth);
          setWishlist(Array.isArray(saved.wishlist) ? saved.wishlist : []);
        } else {
          setWishlist([]);
          window.localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      } catch {
        setWishlist([]);
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
      setSelectedAddressId(window.localStorage.getItem(ADDRESS_STORAGE_KEY) || '');
    } catch {
      setCart([]);
      setWishlist([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart, wishlist }));
    } catch {
      // Keep the in-memory cart available when browser storage is blocked.
    }
  }, [cart, wishlist, ready]);

  const changeCartQuantity = useCallback((product, delta, packing = product.packaging?.[0]) => {
    const packId = String(packing?.id || 'ask-in-store');
    const unitPrice = packing?.price || 0;
    setCart((items) => {
      const existing = items.find((item) => item.slug === product.slug && String(item.packId) === packId);
      if (existing) {
        const nextQuantity = Math.min(50, existing.quantity + delta);
        if (nextQuantity <= 0) return items.filter((item) => item !== existing);
        return items.map((item) => item === existing ? { ...item, quantity: nextQuantity } : item);
      }
      if (delta <= 0) return items;
      return [...items, { slug: product.slug, name: product.name, packId, packLabel: packing?.label || 'Ask in store', unitPrice, quantity: Math.min(50, delta) }];
    });
  }, []);

  const changeCartPacking = useCallback((product, currentPackId, packing) => {
    if (!product?.slug || !packing?.id) return;
    const nextPackId = String(packing.id);
    setCart((items) => {
      const current = items.find((item) => item.slug === product.slug && String(item.packId) === String(currentPackId));
      if (!current || String(current.packId) === nextPackId) return items;
      const target = items.find((item) => item.slug === product.slug && String(item.packId) === nextPackId);
      const replacement = {
        ...current,
        packId: nextPackId,
        packLabel: packing.label || 'Ask in store',
        unitPrice: Number(packing.price) || 0,
      };
      if (!target) return items.map((item) => item === current ? replacement : item);
      const mergedQuantity = Math.min(50, Number(target.quantity || 0) + Number(current.quantity || 0));
      return items
        .filter((item) => item !== current)
        .map((item) => item === target ? { ...item, ...replacement, quantity: mergedQuantity } : item);
    });
  }, []);

  const addToCart = useCallback((product, packing = product.packaging?.[0], quantity = 1) => {
    changeCartQuantity(product, quantity, packing);
  }, [changeCartQuantity]);

  const getCartQuantity = useCallback((product, packing = product.packaging?.[0]) => {
    const packId = packing?.id || 'ask-in-store';
    return cart.find((item) => item.slug === product.slug && String(item.packId) === String(packId))?.quantity || 0;
  }, [cart]);

  const toggleWishlist = useCallback((product) => {
    if (!auth?.token) return;
    setWishlist((items) => items.includes(product.slug)
      ? items.filter((slug) => slug !== product.slug)
      : [...items, product.slug]);
  }, [auth?.token]);

  const removeFromCart = useCallback((slug, packId) => {
    setCart((items) => items.filter((item) => !(item.slug === slug && String(item.packId) === String(packId))));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const saveAuth = useCallback((nextAuth) => {
    setAuth(nextAuth || { token: '', user: null });
    if (!nextAuth) setWishlist([]);
    try {
      if (nextAuth?.token && nextAuth?.user) window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
      else window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Keep the current session in memory when browser storage is blocked.
    }
  }, []);

  const selectAddress = useCallback((addressId) => {
    const nextId = addressId == null ? '' : String(addressId);
    setSelectedAddressId(nextId);
    try {
      if (nextId) window.localStorage.setItem(ADDRESS_STORAGE_KEY, nextId);
      else window.localStorage.removeItem(ADDRESS_STORAGE_KEY);
    } catch {
      // Keep the current selection in memory when browser storage is blocked.
    }
  }, []);

  const value = useMemo(() => ({
    cart,
    ready,
    auth,
    saveAuth,
    selectedAddressId,
    selectAddress,
    wishlist,
    cartCount: cart.length,
    cartTotal: cart.some((item) => !item.unitPrice) ? null : cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
    wishlistCount: wishlist.length,
    addToCart,
    changeCartQuantity,
    changeCartPacking,
    removeFromCart,
    clearCart,
    getCartQuantity,
    toggleWishlist,
    isWishlisted: (slug) => wishlist.includes(slug),
  }), [cart, wishlist, ready, auth, saveAuth, selectedAddressId, selectAddress, addToCart, changeCartQuantity, changeCartPacking, getCartQuantity, toggleWishlist, removeFromCart, clearCart]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used inside StoreProvider.');
  return context;
}
