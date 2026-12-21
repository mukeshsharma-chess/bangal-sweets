import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { getStorefrontUser } from "@/lib/storefront-auth";

const { StorefrontOrders } = models;

export async function GET(request, { params }) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to view this order." }, { status: 401 });

  try {
    const { orderId } = await params;
    const order = await StorefrontOrders.findOne({ where: { razorpayOrderId: orderId, customerId: customer.id } });
    if (!order) return NextResponse.json({ success: false, message: "Order not found." }, { status: 404 });

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.razorpayOrderId,
        paymentId: order.razorpayPaymentId,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        amount: order.amount,
        subtotal: order.subtotal,
        deliveryCharge: order.deliveryCharge || 0,
        deliveryDistanceKm: order.deliveryDistanceKm || null,
        currency: order.currency,
        createdAt: order.paidAt || order.createdAt,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        items: order.items || [],
        deliveryAddress: order.deliveryAddress || null,
      },
    });
  } catch (error) {
    console.error("Unable to load storefront order:", error.message);
    return NextResponse.json({ success: false, message: "Could not load this order right now." }, { status: 500 });
  }
}
