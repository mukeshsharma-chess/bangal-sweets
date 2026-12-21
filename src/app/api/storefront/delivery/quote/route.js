import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { getStorefrontUser } from "@/lib/storefront-auth";
import { getStorefrontDeliveryQuote } from "@/lib/storefront-delivery";

const { StorefrontAddresses } = models;

export async function GET(request) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to calculate delivery." }, { status: 401 });
  const addressId = new URL(request.url).searchParams.get("addressId");
  if (!addressId) return NextResponse.json({ success: false, message: "Select a delivery address." }, { status: 400 });

  try {
    const address = await StorefrontAddresses.findOne({ where: { id: addressId, customerId: customer.id } });
    if (!address) return NextResponse.json({ success: false, message: "Delivery address not found." }, { status: 404 });
    const quote = await getStorefrontDeliveryQuote(address);
    if (!quote) return NextResponse.json({ success: false, message: "Could not calculate the distance to this address. Edit it and select the location on the map." }, { status: 422 });
    return NextResponse.json({ success: true, quote });
  } catch (error) {
    console.error("Unable to calculate storefront delivery:", error.message);
    return NextResponse.json({ success: false, message: "Could not calculate delivery right now." }, { status: 500 });
  }
}
