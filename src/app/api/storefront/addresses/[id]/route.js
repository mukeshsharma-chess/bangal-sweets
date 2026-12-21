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

async function findOwnedAddress(request, params) {
  const customer = getStorefrontUser(request);
  if (!customer) return { error: NextResponse.json({ success: false, message: "Please sign in to manage addresses." }, { status: 401 }) };
  const { id } = await params;
  const address = await StorefrontAddresses.findOne({ where: { id, customerId: customer.id } });
  if (!address) return { error: NextResponse.json({ success: false, message: "Address not found." }, { status: 404 }) };
  return { address };
}

export async function PATCH(request, { params }) {
  try {
    const result = await findOwnedAddress(request, params);
    if (result.error) return result.error;
    const body = await request.json();
    const values = cleanAddress(body);
    const validationError = validateAddress(values);
    if (validationError) return NextResponse.json({ success: false, message: validationError }, { status: 400 });
    await result.address.update(values);
    return NextResponse.json({ success: true, address: result.address });
  } catch (error) {
    console.error("Unable to update storefront address:", error.message);
    return NextResponse.json({ success: false, message: "Could not update this address." }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const result = await findOwnedAddress(request, params);
    if (result.error) return result.error;
    await result.address.destroy();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to remove storefront address:", error.message);
    return NextResponse.json({ success: false, message: "Could not remove this address." }, { status: 500 });
  }
}
