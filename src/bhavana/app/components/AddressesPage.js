'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import CustomerAuthModal from './CustomerAuthModal';
import { useStore } from '../store/StoreProvider';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

const EMPTY_ADDRESS = { label: 'Home', recipientName: '', phone: '', addressLine1: '', addressLine2: '', neighborhood: '', locality: '', landmark: '', city: '', state: '', postalCode: '', country: 'India', formattedAddress: '', placeId: '', latitude: null, longitude: null };
const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
let googleMapsReady;

function loadGoogleMaps() {
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps);
  if (googleMapsReady) return googleMapsReady;
  googleMapsReady = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-google-maps]');
    const script = existing || document.createElement('script');
    script.addEventListener('load', () => window.google?.maps ? resolve(window.google.maps) : reject(new Error('Google Maps did not load.')), { once: true });
    script.addEventListener('error', () => reject(new Error('Google Maps could not load.')), { once: true });
    if (!existing) {
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&v=weekly&loading=async`;
      script.async = true;
      script.defer = true;
      script.dataset.googleMaps = 'true';
      document.head.appendChild(script);
    }
  }).catch((error) => { googleMapsReady = null; throw error; });
  return googleMapsReady;
}

function getAddressParts(components = []) {
  const value = (...types) => {
    const part = components.find((component) => types.some((type) => (component.types || []).includes(type)));
    return part?.longText || part?.long_name || part?.shortText || part?.short_name || '';
  };
  const neighborhood = value('neighborhood', 'sublocality_level_3', 'sublocality_level_2');
  const locality = value('sublocality_level_1', 'sublocality', 'administrative_area_level_3');
  const city = value('locality', 'postal_town', 'administrative_area_level_2') || value('administrative_area_level_3');
  return {
    neighborhood,
    locality: locality.toLowerCase() === neighborhood.toLowerCase() ? '' : locality,
    city: [neighborhood, locality].some((part) => part && part.toLowerCase() === city.toLowerCase()) ? '' : city,
    state: value('administrative_area_level_1'),
    postalCode: value('postal_code'),
    country: value('country') || 'India',
  };
}

function getStreetAddress(components = []) {
  const value = (...types) => {
    const part = components.find((component) => types.some((type) => (component.types || []).includes(type)));
    return part?.longText || part?.long_name || part?.shortText || part?.short_name || '';
  };
  return [...new Set([
    value('street_address'),
    value('subpremise'),
    value('premise'),
    value('street_number'),
    value('route'),
  ].filter(Boolean))].join(', ');
}

const localLabel = (address) => [address.addressLine1, address.addressLine2, address.neighborhood, address.locality, address.landmark, address.city, address.state, address.postalCode, address.country].filter(Boolean).join(', ');

export default function AddressesPage() {
  const router = useRouter();
  const { ready, auth, saveAuth, selectedAddressId, selectAddress } = useStore();
  const autocompleteHost = useRef(null);
  const autocompleteElementRef = useRef(null);
  const searchLocationRef = useRef(null);
  const [returnTo, setReturnTo] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [mapMessage, setMapMessage] = useState('');
  const [message, setMessage] = useState('');
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const candidate = new URLSearchParams(window.location.search).get('returnTo') || '';
    setReturnTo(candidate.startsWith('/') && !candidate.startsWith('//') ? candidate : '');
  }, []);

  useEffect(() => {
    if (!auth?.token) return;
    let active = true;
    setLoading(true);
    api.GetBhavanaAddresses(auth.token)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load saved addresses.')))
      .then((result) => { if (active) setAddresses(result.addresses || []); })
      .catch((error) => { if (active) setMessage(error.message || 'Could not load saved addresses.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [auth?.token]);

  useEffect(() => {
    if (!formOpen || !GOOGLE_MAPS_KEY || !autocompleteHost.current) return undefined;
    let active = true;
    let autocompleteElement;
    loadGoogleMaps().then(async (maps) => {
      const { PlaceAutocompleteElement } = await maps.importLibrary('places');
      if (!active || !autocompleteHost.current) return;
      autocompleteElement = new PlaceAutocompleteElement();
      autocompleteElementRef.current = autocompleteElement;
      autocompleteElement.setAttribute('placeholder', 'Search street, building, or landmark');
      autocompleteElement.setAttribute('included-region-codes', 'in');
      if (searchLocationRef.current) autocompleteElement.locationBias = { center: searchLocationRef.current, radius: 10000 };
      autocompleteElement.addEventListener('gmp-select', async (event) => {
        try {
          const place = event.placePrediction.toPlace();
          await place.fetchFields({ fields: ['formattedAddress', 'location', 'id', 'addressComponents'] });
          const location = place.location;
          if (location) searchLocationRef.current = { lat: location.lat(), lng: location.lng() };
          const streetAddress = getStreetAddress(place.addressComponents || []);
          setForm((previous) => ({
            ...previous,
            addressLine1: streetAddress || previous.addressLine1,
            formattedAddress: place.formattedAddress || '',
            placeId: place.id || '',
            latitude: location?.lat() ?? null,
            longitude: location?.lng() ?? null,
            ...getAddressParts(place.addressComponents || []),
          }));
          setMapMessage(streetAddress ? 'Address selected. Check the street and add your flat or unit number.' : 'Google filled the neighborhood and postal details. Enter your building or street address.');
        } catch {
          setMapMessage('Could not read this Google Maps result. Please enter the address manually.');
        }
      });
      autocompleteHost.current.replaceChildren(autocompleteElement);
    }).catch((error) => setMapMessage(error.message || 'Google Maps is unavailable. You can enter the address manually.'));
    return () => { active = false; autocompleteElement?.remove(); autocompleteElementRef.current = null; };
  }, [formOpen]);
  function updateField(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openNewAddress() {
    setEditingId('');
    setForm({ ...EMPTY_ADDRESS, recipientName: auth?.user?.name || '', phone: auth?.user?.phone || '' });
    setMapMessage('');
    setMessage('');
    setFormOpen(true);
  }

  function openEdit(address) {
    setEditingId(String(address.id));
    setForm({ ...EMPTY_ADDRESS, ...address });
    setMapMessage('');
    setMessage('');
    setFormOpen(true);
  }

  function selectAndReturnAddress(address) {
    selectAddress(address.id);
    if (returnTo) router.push(returnTo);
    else setMessage(`${address.label} address selected for your next checkout.`);
  }

  async function saveAddress(event) {
    event.preventDefault();
    if (!auth?.token) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await api.SaveBhavanaAddress(form, auth.token, editingId || undefined);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not save address.');
      setAddresses((current) => editingId ? current.map((entry) => entry.id === result.address.id ? result.address : entry) : [result.address, ...current]);
      setFormOpen(false);
      setMessage('Address saved.');
      if (returnTo) selectAndReturnAddress(result.address);
    } catch (error) {
      setMessage(error.message || 'Could not save address.');
    } finally {
      setSaving(false);
    }
  }

  async function removeAddress(address) {
    const response = await api.DeleteBhavanaAddress(address.id, auth.token);
    const result = await response.json();
    if (!response.ok || !result.success) {
      setMessage(result.message || 'Could not remove this address.');
      return;
    }
    setAddresses((current) => current.filter((entry) => entry.id !== address.id));
    if (String(selectedAddressId) === String(address.id)) selectAddress('');
    setMessage('Address removed.');
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setMapMessage('Location is not available in this browser. Enter the address manually.');
      return;
    }
    setLocating(true);
    setMapMessage('Finding your current location…');
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const latitude = coords.latitude;
      const longitude = coords.longitude;
      const center = { lat: latitude, lng: longitude };
      searchLocationRef.current = center;
      if (autocompleteElementRef.current) autocompleteElementRef.current.locationBias = { center, radius: 10000 };
      setForm((previous) => ({ ...previous, latitude, longitude }));
      if (!GOOGLE_MAPS_KEY) {
        setMapMessage(`Location found (${latitude.toFixed(5)}, ${longitude.toFixed(5)}). Add the street and postal details manually.`);
        setLocating(false);
        return;
      }
      try {
        const response = await api.GetBhavanaGeocode(latitude, longitude);
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not resolve current location.');
        const place = result.result;
        if (place) {
          const streetAddress = getStreetAddress(place.addressComponents || []);
          setForm((previous) => ({ ...previous, addressLine1: streetAddress || previous.addressLine1, formattedAddress: place.formattedAddress, placeId: place.placeId || '', ...getAddressParts(place.addressComponents || []), latitude, longitude }));
          setMapMessage(streetAddress ? 'Current location found. Check the street and add your flat or unit number.' : 'Location found. Neighborhood, locality, city, and postal code were filled; enter your building or street.');
        } else setMapMessage('Location found. Please fill the street address manually.');
      } catch (error) {
        setMapMessage(error.message || 'Location found, but Google could not resolve the address. Enter it manually.');
      } finally {
        setLocating(false);
      }
    }, (error) => {
      setMapMessage(error.code === 1 ? 'Allow location access or enter the address manually.' : 'Could not find your location. Enter the address manually.');
      setLocating(false);
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }

  return <>
    <SiteHeader activePage="account" />
    <main className="addresses-page section-wrap">
      <div className="cart-page-heading"><div><p className="product-kicker">DELIVERY DETAILS</p><h1>Your <em>addresses.</em></h1><p>Save up to three places for your orders.</p></div></div>
      {!ready ? <div className="cart-empty"><p>Loading…</p></div> : !auth?.token ? <section className="cart-empty"><span>⌖</span><h2>Sign in to manage addresses</h2><p>Use your mobile number to add a delivery address.</p><button className="cart-continue-button" type="button" onClick={() => setShowAuth(true)}>Sign in with mobile</button></section> : <>
        <div className="addresses-toolbar"><p>{addresses.length} of 3 saved addresses</p>{addresses.length < 3 && !formOpen && <button className="cart-checkout-button" type="button" onClick={openNewAddress}>Add an address <span>＋</span></button>}</div>
        {message && <p className="addresses-message" aria-live="polite">{message}</p>}
        {loading ? <p className="account-empty-orders">Loading saved addresses…</p> : addresses.length ? <div className="saved-address-grid">{addresses.map((address) => <article className={`saved-address-card${String(selectedAddressId) === String(address.id) ? ' is-selected' : ''}`} key={address.id}>
          <div className="saved-address-top"><span className="saved-address-icon">{address.label === 'Home' ? '⌂' : address.label === 'Work' ? '▤' : '⌖'}</span><strong>{address.label}</strong>{String(selectedAddressId) === String(address.id) && <small>Selected</small>}</div>
          <h2>{address.recipientName}</h2><p>{localLabel(address)}</p><span className="saved-address-phone">{address.phone}</span>
          <div className="saved-address-actions"><button type="button" onClick={() => openEdit(address)}>Edit</button><button type="button" onClick={() => removeAddress(address)}>Remove</button><button type="button" onClick={() => selectAndReturnAddress(address)}>{returnTo ? 'Use for checkout' : 'Select'}</button></div>
        </article>)}</div> : !formOpen && <section className="cart-empty address-empty"><span>⌖</span><h2>No saved addresses</h2><p>Add an address manually or select your location.</p></section>}
        {formOpen && <section className="address-form-card"><div className="address-form-heading"><div><p className="cart-summary-kicker">{editingId ? 'EDIT SAVED ADDRESS' : 'NEW DELIVERY ADDRESS'}</p><h2>{editingId ? 'Update address' : 'Add an address'}</h2></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Close address form">×</button></div>
          <div className="address-type-picker" role="group" aria-label="Address type">{['Home', 'Work', 'Hotel'].map((label) => <button type="button" key={label} className={form.label === label ? 'active' : ''} onClick={() => setForm((previous) => ({ ...previous, label }))}>{label}</button>)}</div>
          {GOOGLE_MAPS_KEY && <div className="google-address-field"><label htmlFor="google-place-search">Search address with Google Maps</label><div id="google-place-search" ref={autocompleteHost} className="google-place-host"/><p>Choose a result to fill neighborhood, locality, city, and postal code. You can refine the address below.</p></div>}
          <button className="use-location-button" type="button" disabled={locating} onClick={useCurrentLocation}><span>⌖</span>{locating ? 'Finding your location…' : 'Use my current location'}</button>
          {mapMessage && <p className="address-map-message" role="status">{mapMessage}</p>}
          {form.latitude != null && form.longitude != null && <p className="address-coordinates">Location pin: {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}</p>}
          <form className="address-form" onSubmit={saveAddress}>
            <label>Recipient name<input name="recipientName" autoComplete="name" value={form.recipientName} onChange={updateField} required maxLength={80}/></label>
            <label>Mobile number<input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} required/></label>
            <label className="address-field-wide">Flat, building, and street<input name="addressLine1" autoComplete="address-line1" value={form.addressLine1} onChange={updateField} required maxLength={180}/></label>
            <label>Flat / apartment details<input name="addressLine2" autoComplete="address-line2" value={form.addressLine2} onChange={updateField}/></label>
            <label>Neighborhood<input name="neighborhood" value={form.neighborhood} onChange={updateField}/></label>
            <label>Locality<input name="locality" value={form.locality} onChange={updateField}/></label>
            <label>Landmark<input name="landmark" value={form.landmark} onChange={updateField}/></label>
            <label>City<input name="city" autoComplete="address-level2" value={form.city} onChange={updateField} required/></label>
            <label>State<input name="state" autoComplete="address-level1" value={form.state} onChange={updateField} required/></label>
            <label>Postal code<input name="postalCode" autoComplete="postal-code" inputMode="numeric" value={form.postalCode} onChange={updateField} required/></label>
            <label>Country<input name="country" autoComplete="country-name" value={form.country} onChange={updateField} required/></label>
            <div className="address-form-actions"><button className="cart-checkout-button" type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Save address'}</button></div>
          </form>
        </section>}
      </>}
    </main>
    <SiteFooter />
    {showAuth && <CustomerAuthModal onClose={() => setShowAuth(false)} onAuthenticated={(customerAuth) => { saveAuth(customerAuth); setShowAuth(false); }} />}
  </>;
}
