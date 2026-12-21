const FREE_RADIUS_KM = 2;
const RATE_PER_KM = 5;
const MAX_DELIVERY_CHARGE = 20;
const SHOP_ADDRESS = "Bhavana Sweets & Namakeen, Shop 2, 3 & 4, Plot B 2, Sector 20, Nerul East, Navi Mumbai, Maharashtra 400706, India";
let cachedShopCoordinates;

function validCoordinates(latitude, longitude) {
  return latitude !== undefined && latitude !== null && latitude !== ""
    && longitude !== undefined && longitude !== null && longitude !== ""
    && Number.isFinite(Number(latitude)) && Number(latitude) >= -90 && Number(latitude) <= 90
    && Number.isFinite(Number(longitude)) && Number(longitude) >= -180 && Number(longitude) <= 180;
}

function getDistanceKm(first, second) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latitudeDifference = radians(second.latitude - first.latitude);
  const longitudeDifference = radians(second.longitude - first.longitude);
  const value = Math.sin(latitudeDifference / 2) ** 2
    + Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude)) * Math.sin(longitudeDifference / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

async function geocodeAddress(address) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey || !address) return null;
  try {
    const url = new URL(`https://geocode.googleapis.com/v4/geocode/address/${encodeURIComponent(address)}`);
    url.searchParams.set("languageCode", "en");
    url.searchParams.set("regionCode", "in");
    const response = await fetch(url, {
      headers: { "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": "results.location" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const result = await response.json();
    const location = result.results?.[0]?.location;
    return validCoordinates(location?.latitude, location?.longitude)
      ? { latitude: Number(location.latitude), longitude: Number(location.longitude) }
      : null;
  } catch {
    return null;
  }
}

async function getShopCoordinates() {
  if (validCoordinates(process.env.BHAVANA_SHOP_LATITUDE, process.env.BHAVANA_SHOP_LONGITUDE)) {
    return { latitude: Number(process.env.BHAVANA_SHOP_LATITUDE), longitude: Number(process.env.BHAVANA_SHOP_LONGITUDE) };
  }
  if (!cachedShopCoordinates) cachedShopCoordinates = geocodeAddress(SHOP_ADDRESS);
  const coordinates = await cachedShopCoordinates;
  if (!coordinates) cachedShopCoordinates = null;
  return coordinates;
}

export async function getStorefrontDeliveryQuote(address) {
  let destination = validCoordinates(address.latitude, address.longitude)
    ? { latitude: Number(address.latitude), longitude: Number(address.longitude) }
    : null;
  if (!destination) {
    const addressText = [address.addressLine1, address.addressLine2, address.neighborhood, address.locality, address.landmark, address.city, address.state, address.postalCode, address.country].filter(Boolean).join(", ");
    destination = await geocodeAddress(addressText);
  }
  const shop = await getShopCoordinates();
  if (!destination || !shop) return null;
  const distanceKm = getDistanceKm(shop, destination);
  const charge = distanceKm > FREE_RADIUS_KM ? Math.min(MAX_DELIVERY_CHARGE, Math.ceil((distanceKm - FREE_RADIUS_KM) * RATE_PER_KM)) : 0;
  return { distanceKm: Number(distanceKm.toFixed(2)), deliveryCharge: charge, freeRadiusKm: FREE_RADIUS_KM, ratePerKm: RATE_PER_KM, maxDeliveryCharge: MAX_DELIVERY_CHARGE };
}
