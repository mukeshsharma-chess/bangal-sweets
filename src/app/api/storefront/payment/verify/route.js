import { NextResponse } from "next/server";
import crypto from "node:crypto";
import Razorpay from "razorpay";
import models from "@/models/index.js";
import { getRazorpayCredentials } from "@/lib/razorpay-config";
import { getStorefrontUser } from "@/lib/storefront-auth";

const { StorefrontOrders } = models;

export async function POST(request) {
  try {
    const customer = getStorefrontUser(request);
    if (!customer) return NextResponse.json({ success: false, message: "Please sign in before verifying this payment." }, { status: 401 });
    const { keyId, keySecret } = getRazorpayCredentials();
    if (!keyId || !keySecret) return NextResponse.json({ success: false, message: "Razorpay API credentials are not configured" }, { status: 503 });
    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = await request.json();
    if (![orderId, paymentId, signature].every((value) => typeof value === "string" && value)) {
      return NextResponse.json({ success: false, message: "Payment verification details are incomplete." }, { status: 400 });
    }

    const record = await StorefrontOrders.findOne({ where: { razorpayOrderId: orderId } });
    if (!record) return NextResponse.json({ success: false, message: "Payment order was not found." }, { status: 404 });
    if (String(record.customerId) !== String(customer.id)) return NextResponse.json({ success: false, message: "This payment order belongs to another customer." }, { status: 403 });

    const expected = crypto.createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest();
    const received = Buffer.from(signature, "hex");
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
      return NextResponse.json({ success: false, message: "Payment signature is invalid." }, { status: 400 });
    }

    const payment = await new Razorpay({ key_id: keyId, key_secret: keySecret }).payments.fetch(paymentId);
    if (payment.order_id !== orderId || Number(payment.amount) !== Number(record.amount) || payment.currency !== "INR") {
      return NextResponse.json({ success: false, message: "Payment details do not match the order." }, { status: 400 });
    }
    if (payment.status === "captured") {
      await record.update({ paymentStatus: "PAID", razorpayPaymentId: paymentId, paymentMethod: payment.method || null, paidAt: new Date() });
    } else if (payment.status === "failed") {
      await record.update({ paymentStatus: "FAILED", razorpayPaymentId: paymentId });
      return NextResponse.json({ success: false, message: "Payment was not completed. Please try again." }, { status: 402 });
    }

    return NextResponse.json({ success: true, paymentStatus: payment.status === "captured" ? "PAID" : "PENDING" });
  } catch (error) {
    console.error("Unable to verify storefront Razorpay payment:", error.message);
    return NextResponse.json({ success: false, message: "Could not verify the payment. Contact the shop if money was deducted." }, { status: 500 });
  }
}
