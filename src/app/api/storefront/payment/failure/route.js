import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import models from "@/models/index.js";
import { getRazorpayCredentials } from "@/lib/razorpay-config";
import { getStorefrontUser } from "@/lib/storefront-auth";

const { StorefrontOrders } = models;

export async function POST(request) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to view this payment." }, { status: 401 });

  try {
    const { orderId, paymentId } = await request.json();
    if (typeof orderId !== "string" || typeof paymentId !== "string" || !orderId || !paymentId) {
      return NextResponse.json({ success: false, message: "Payment details are incomplete." }, { status: 400 });
    }

    const record = await StorefrontOrders.findOne({ where: { razorpayOrderId: orderId, customerId: customer.id } });
    if (!record) return NextResponse.json({ success: false, message: "Order not found." }, { status: 404 });
    if (record.paymentStatus === "PAID") return NextResponse.json({ success: false, message: "This order has already been paid." }, { status: 409 });

    const { keyId, keySecret } = getRazorpayCredentials();
    if (!keyId || !keySecret) return NextResponse.json({ success: false, message: "Razorpay API credentials are not configured." }, { status: 503 });
    const payment = await new Razorpay({ key_id: keyId, key_secret: keySecret }).payments.fetch(paymentId);
    if (payment.order_id !== orderId || Number(payment.amount) !== Number(record.amount) || payment.currency !== record.currency) {
      return NextResponse.json({ success: false, message: "Payment details do not match this order." }, { status: 400 });
    }
    if (payment.status !== "failed") return NextResponse.json({ success: false, message: "This payment attempt is still being processed." }, { status: 409 });

    await record.update({ paymentStatus: "FAILED", razorpayPaymentId: paymentId, paymentMethod: payment.method || null });
    return NextResponse.json({ success: true, paymentStatus: "FAILED" });
  } catch (error) {
    console.error("Unable to record storefront payment failure:", error.message);
    return NextResponse.json({ success: false, message: "Could not confirm this payment failure." }, { status: 500 });
  }
}
