import { NextResponse } from "next/server";
import { getLiveProductBySlug } from "@/bhavana/lib/live-catalog";
import { getRazorpayCredentials } from "@/lib/razorpay-config";
import models from "@/models/index.js";
import Razorpay from "razorpay";
import { getStorefrontUser } from "@/lib/storefront-auth";
import { getStorefrontDeliveryQuote } from "@/lib/storefront-delivery";

const { StorefrontOrders, StorefrontAddresses } = models;

export async function POST(request) {
  try {
    const customer = getStorefrontUser(request);
    if (!customer) return NextResponse.json({ success: false, message: "Please sign in with your mobile number before checkout." }, { status: 401 });
    const { keyId, keySecret } = getRazorpayCredentials();
    if (!keyId || !keySecret) {
      return NextResponse.json({ success: false, message: "Razorpay API credentials are not configured" }, { status: 503 });
    }

    const body = await request.json();
    const addressId = body.addressId;
    const address = await StorefrontAddresses.findOne({ where: { id: addressId, customerId: customer.id } });
    if (!address) return NextResponse.json({ success: false, message: "Select a saved delivery address before checkout." }, { status: 400 });
    const deliveryQuote = await getStorefrontDeliveryQuote(address);
    if (!deliveryQuote) return NextResponse.json({ success: false, message: "Could not calculate delivery to this address. Edit it and select the location on the map." }, { status: 422 });
    const requestedItems = Array.isArray(body.items)
      ? body.items
      : [{ slug: body.slug, packingId: body.packingId, quantity: body.quantity }];
    if (!requestedItems.length || requestedItems.length > 50) {
      return NextResponse.json({ success: false, message: "Your cart is empty or has too many different items." }, { status: 400 });
    }

    const items = [];
    for (const requested of requestedItems) {
      const slug = typeof requested.slug === "string" ? requested.slug.trim() : "";
      const packingId = typeof requested.packingId === "string" ? requested.packingId : "";
      const quantity = Number(requested.quantity);
      if (!slug || !packingId || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return NextResponse.json({ success: false, message: "Each cart item needs a valid pack and quantity from 1 to 50." }, { status: 400 });
      }
      const product = await getLiveProductBySlug(slug);
      const packing = product?.packaging?.find((option) => String(option.id) === packingId);
      const unitPrice = Number(packing?.price);
      if (!product || !packing || !Number.isFinite(unitPrice) || unitPrice <= 0) {
        return NextResponse.json({ success: false, message: `${product?.name || "A cart item"} or its selected pack is no longer available for online payment.` }, { status: 409 });
      }
      items.push({ product, packing, packingId, quantity, unitPrice, lineTotal: unitPrice * quantity });
    }

    const subtotal = items.reduce((total, item) => total + item.lineTotal, 0);
    const amount = Math.round((subtotal + deliveryQuote.deliveryCharge) * 100);
    const order = await new Razorpay({ key_id: keyId, key_secret: keySecret }).orders.create({
      amount,
      currency: "INR",
      receipt: `bhavana_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      notes: { itemCount: String(items.length), cart: "true", customerId: String(customer.id) },
    });

    await StorefrontOrders.create({
      items: items.map(({ product, packing, packingId, quantity, unitPrice, lineTotal }) => ({
        productSlug: product.slug,
        productName: product.name,
        imageUrl: product.imageUrl || null,
        category: product.category,
        packingId,
        packingLabel: packing.label,
        quantity,
        unitPrice,
        lineTotal,
      })),
      amount,
      subtotal,
      deliveryCharge: deliveryQuote.deliveryCharge,
      deliveryDistanceKm: deliveryQuote.distanceKm,
      currency: "INR",
      razorpayOrderId: order.id,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      deliveryAddress: {
        label: address.label,
        recipientName: address.recipientName,
        phone: address.phone,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        neighborhood: address.neighborhood,
        locality: address.locality,
        landmark: address.landmark,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
        formattedAddress: address.formattedAddress,
        placeId: address.placeId,
        latitude: address.latitude,
        longitude: address.longitude,
      },
      paymentStatus: "PENDING",
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, keyId, delivery: deliveryQuote, order: { id: order.id, amount: order.amount, currency: order.currency } });
  } catch (error) {
    console.error("Unable to create storefront Razorpay order:", error.message);
    return NextResponse.json({ success: false, message: "Could not start payment. Please try again." }, { status: 500 });
  }
}
