'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import fetchApi from '../../../../services/fetchApi';

const api = new fetchApi();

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

function addressParts(components = []) {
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

function streetAddress(components = []) {
  const value = (...types) => {
    const part = components.find((component) => types.some((type) => (component.types || []).includes(type)));
    return part?.longText || part?.long_name || part?.shortText || part?.short_name || '';
  };
  return [...new Set([value('street_address'), value('subpremise'), value('premise'), value('street_number'), value('route')].filter(Boolean))].join(', ');
}

export default function AddressPickerModal({ token, user, initialAddressId, onClose, onSelected }) {
  const autocompleteHost = useRef(null);
  const autocompleteElementRef = useRef(null);
  const searchLocationRef = useRef(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(initialAddressId ? String(initialAddressId) : '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const [form, setForm] = useState({ label: 'Home', recipientName: user?.name || '', phone: user?.phone || '', addressLine1: '', addressLine2: '', neighborhood: '', locality: '', city: '', state: '', postalCode: '', country: 'India', latitude: null, longitude: null });
  const returnTo = typeof window === 'undefined' ? '/cart' : `${window.location.pathname}${window.location.search}`;

  useEffect(() => {
    let active = true;
    api.GetBhavanaAddresses(token)
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Could not load your addresses.')))
      .then((result) => {
        if (active) {
          const savedAddresses = result.addresses || [];
          setAddresses(savedAddresses);
          if (!savedAddresses.length) setAdding(true);
        }
      })
      .catch((requestError) => { if (active) setError(requestError.message || 'Could not load your addresses.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (!adding || !GOOGLE_MAPS_KEY || !autocompleteHost.current) return undefined;
    let active = true;
    let autocompleteElement;
    loadGoogleMaps().then(async (maps) => {
      const { PlaceAutocompleteElement } = await maps.importLibrary('places');
      if (!active || !autocompleteHost.current) return;
      autocompleteElement = new PlaceAutocompleteElement();
      autocompleteElementRef.current = autocompleteElement;
      autocompleteElement.placeholder = 'Search for your building or street';
      autocompleteElement.includedRegionCodes = ['in'];
      if (searchLocationRef.current) autocompleteElement.locationBias = { center: searchLocationRef.current, radius: 10000 };
      autocompleteElement.addEventListener('gmp-select', async (event) => {
        try {
          const place = event.placePrediction.toPlace();
          await place.fetchFields({ fields: ['formattedAddress', 'location', 'id', 'addressComponents'] });
          const center = place.location ? { lat: place.location.lat(), lng: place.location.lng() } : searchLocationRef.current;
          if (center) searchLocationRef.current = center;
          const parts = addressParts(place.addressComponents || []);
          const streetLine = streetAddress(place.addressComponents || []);
          setForm((current) => ({ ...current, addressLine1: streetLine || current.addressLine1, formattedAddress: place.formattedAddress || '', placeId: place.id || '', latitude: center?.lat ?? null, longitude: center?.lng ?? null, ...parts }));
          setLocationMessage(streetLine ? 'Address selected. Check the street and add your flat or unit number.' : 'Google filled the neighborhood and postal details. Enter your building or street address.');
        } catch {
          setLocationMessage('Could not read that result. Please enter your address manually.');
        }
      });
      autocompleteHost.current.replaceChildren(autocompleteElement);
    }).catch(() => setLocationMessage('Google Maps is unavailable. Enter the address manually.'));
    return () => { active = false; autocompleteElement?.remove(); autocompleteElementRef.current = null; };
  }, [adding]);

  const selected = addresses.find((address) => String(address.id) === selectedId);

  async function saveFirstAddress(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await api.SaveBhavanaAddress(form, token);
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not save this address.');
      onSelected(result.address);
    } catch (requestError) {
      setError(requestError.message || 'Could not save this address.');
    } finally {
      setSaving(false);
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Location is not available in this browser. Enter the address manually.');
      return;
    }
    setLocating(true);
    setLocationMessage('Finding your current location…');
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const latitude = coords.latitude;
      const longitude = coords.longitude;
      const center = { lat: latitude, lng: longitude };
      searchLocationRef.current = center;
      if (autocompleteElementRef.current) autocompleteElementRef.current.locationBias = { center, radius: 10000 };
      setForm((current) => ({ ...current, latitude, longitude }));
      if (!GOOGLE_MAPS_KEY) {
        setLocationMessage(`Location found (${latitude.toFixed(5)}, ${longitude.toFixed(5)}). Add the street and postal details manually.`);
        setLocating(false);
        return;
      }
      try {
        const response = await api.GetBhavanaGeocode(latitude, longitude);
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not resolve current location.');
        const place = result.result;
        if (place) {
          const parts = addressParts(place.addressComponents);
          const streetLine = streetAddress(place.addressComponents || []);
          setForm((current) => ({ ...current, addressLine1: streetLine || current.addressLine1, formattedAddress: place.formattedAddress, placeId: place.placeId || '', ...parts, latitude, longitude }));
          setLocationMessage(streetLine ? 'Current location found. Check the street and add your flat or unit number.' : 'Location found. Neighborhood, locality, city, and postal code were filled; enter your building or street.');
        } else setLocationMessage('Location found. Please fill the street address manually.');
      } catch (error) {
        setLocationMessage(error.message || 'Location found, but Google could not resolve the address. Enter it manually.');
      } finally {
        setLocating(false);
      }
    }, (error) => {
      setLocationMessage(error.code === 1 ? 'Allow location access or enter the address manually.' : 'Could not find your location. Enter the address manually.');
      setLocating(false);
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }

  return <div className="customer-auth-backdrop address-picker-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="address-picker-modal" role="dialog" aria-modal="true" aria-labelledby="address-picker-title">
      <button className="customer-auth-close" type="button" onClick={onClose} aria-label="Close address selection">×</button>
      <p className="product-kicker">DELIVERY DETAILS</p><h2 id="address-picker-title">{adding ? 'Add your address' : 'Choose an address'}</h2><p className="customer-auth-intro">{adding ? 'Save a delivery address to continue with your order.' : 'Select where you’d like this order delivered.'}</p>
      {loading ? <p className="address-picker-empty">Loading saved addresses…</p> : adding ? <>
        {addresses.length > 0 && <button className="address-picker-back" type="button" onClick={() => setAdding(false)}>← Choose a saved address</button>}
        <div className="address-type-picker" role="group" aria-label="Address type">{['Home', 'Work', 'Hotel'].map((label) => <button type="button" key={label} className={form.label === label ? 'active' : ''} onClick={() => setForm((current) => ({ ...current, label }))}>{label}</button>)}</div>
        {GOOGLE_MAPS_KEY && <div className="google-address-field"><label>Search address with Google Maps</label><div ref={autocompleteHost} className="google-place-host"/><p>Choose a result to fill neighborhood, locality, city, and postal code.</p></div>}
        <button className="use-location-button address-picker-location" type="button" disabled={locating} onClick={useCurrentLocation}><span>⌖</span>{locating ? 'Finding your location…' : 'Use my current location'}</button>
        {locationMessage && <p className="address-map-message" role="status">{locationMessage}</p>}
        <form className="address-picker-form" onSubmit={saveFirstAddress}>
          <label>Recipient name<input name="recipientName" value={form.recipientName} onChange={updateField} required maxLength={80}/></label>
          <label>Mobile number<input name="phone" type="tel" value={form.phone} onChange={updateField} required/></label>
          <label className="address-picker-wide">Flat, building, and street<input name="addressLine1" value={form.addressLine1} onChange={updateField} required maxLength={180}/></label>
          <label>Flat / apartment details<input name="addressLine2" value={form.addressLine2} onChange={updateField}/></label>
          <label>Neighborhood<input name="neighborhood" value={form.neighborhood} onChange={updateField}/></label>
          <label>Locality<input name="locality" value={form.locality} onChange={updateField}/></label>
          <label>City<input name="city" value={form.city} onChange={updateField} required/></label>
          <label>State<input name="state" value={form.state} onChange={updateField} required/></label>
          <label>Postal code<input name="postalCode" inputMode="numeric" value={form.postalCode} onChange={updateField} required/></label>
          <label>Country<input name="country" value={form.country} onChange={updateField} required/></label>
          <button className="cart-checkout-button address-picker-save" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save address and continue'} <span>↗</span></button>
        </form>
      </> : error ? <p className="customer-auth-error">{error}</p> : <div className="address-picker-list">{addresses.map((address) => <label className={`address-option${selectedId === String(address.id) ? ' selected' : ''}`} key={address.id}>
        <input type="radio" name="deliveryAddress" value={address.id} checked={selectedId === String(address.id)} onChange={() => setSelectedId(String(address.id))} />
        <span className="address-option-copy"><strong>{address.label} <i>{address.recipientName}</i></strong><span>{[address.addressLine1, address.addressLine2, address.neighborhood, address.locality, address.city, address.state, address.postalCode].filter(Boolean).join(', ')}</span><small>{address.phone}</small></span>
      </label>)}</div>}
      {error && !loading && adding && <p className="customer-auth-error">{error}</p>}
      {!loading && !adding && <div className="address-picker-actions"><div><Link href={`/account/addresses?returnTo=${encodeURIComponent(returnTo)}`}>Manage addresses</Link>{addresses.length < 3 && <button type="button" onClick={() => { setError(''); setAdding(true); }}>Add another</button>}</div><button className="cart-checkout-button" type="button" disabled={!selected} onClick={() => onSelected(selected)}>Use this address <span>↗</span></button></div>}
    </section>
  </div>;
}
