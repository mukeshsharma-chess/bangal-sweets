import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { getStorefrontUser } from "@/lib/storefront-auth";

const { StorefrontAddresses } = models;
const ADDRESS_TYPES = new Set(["Home", "Work", "Hotel"]);

function cleanAddress(body = {}) {
  const latitude = body.latitude == null || body.latitude === "" ? null : Number(body.latitude);
  const longitude = body.longitude == null || body.longitude === "" ? null : Number(body.longitude);
  return {
    label: ADDRESS_TYPES.has(body.label) ? body.label : "Home",
    recipientName: typeof body.recipientName === "string" ? body.recipientName.trim() : "",
    phone: typeof body.phone === "string" ? body.phone.trim() : "",
    addressLine1: typeof body.addressLine1 === "string" ? body.addressLine1.trim() : "",
    addressLine2: typeof body.addressLine2 === "string" ? body.addressLine2.trim() : "",
    neighborhood: typeof body.neighborhood === "string" ? body.neighborhood.trim() : "",
    locality: typeof body.locality === "string" ? body.locality.trim() : "",
    landmark: typeof body.landmark === "string" ? body.landmark.trim() : "",
    city: typeof body.city === "string" ? body.city.trim() : "",
    state: typeof body.state === "string" ? body.state.trim() : "",
    postalCode: typeof body.postalCode === "string" ? body.postalCode.trim() : "",
    country: typeof body.country === "string" && body.country.trim() ? body.country.trim() : "India",
    formattedAddress: typeof body.formattedAddress === "string" ? body.formattedAddress.trim() : "",
    placeId: typeof body.placeId === "string" ? body.placeId.trim() : "",
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
  };
}

function validateAddress(address) {
  if (!address.recipientName || address.recipientName.length > 80) return "Enter the recipient’s name.";
  if (!/^\+?[\d\s()-]{10,18}$/.test(address.phone)) return "Enter a valid contact number.";
  if (!address.addressLine1 || address.addressLine1.length > 180) return "Enter the street address.";
  if (!address.city || !address.state || !/^\d{4,10}$/.test(address.postalCode)) return "Enter the city, state, and a valid postal code.";
  return "";
}

export async function GET(request) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to manage addresses." }, { status: 401 });
  try {
    const addresses = await StorefrontAddresses.findAll({ where: { customerId: customer.id }, order: [["createdAt", "DESC"]], limit: 3 });
    return NextResponse.json({ success: true, addresses });
  } catch (error) {
    console.error("Unable to load storefront addresses:", error.message);
    return NextResponse.json({ success: false, message: "Could not load saved addresses." }, { status: 500 });
  }
}

export async function POST(request) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to save an address." }, { status: 401 });
  try {
    const address = cleanAddress(await request.json());
    const validationError = validateAddress(address);
    if (validationError) return NextResponse.json({ success: false, message: validationError }, { status: 400 });
    const count = await StorefrontAddresses.count({ where: { customerId: customer.id } });
    if (count >= 3) return NextResponse.json({ success: false, message: "You can save up to 3 addresses. Edit or remove one to add another." }, { status: 409 });
    const saved = await StorefrontAddresses.create({ ...address, customerId: customer.id });
    return NextResponse.json({ success: true, address: saved }, { status: 201 });
  } catch (error) {
    console.error("Unable to save storefront address:", error.message);
    return NextResponse.json({ success: false, message: "Could not save this address." }, { status: 500 });
  }
}
