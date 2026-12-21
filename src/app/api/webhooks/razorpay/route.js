import { NextResponse } from "next/server";
import crypto from "node:crypto";
import models from "@/models/index.js";
import { sendOrderConfirmationWhatsApp } from "@/lib/twilio-whatsapp";

const { StorefrontOrders } = models;

export async function POST(request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) return NextResponse.json({ success: false, message: "Webhook secret is not configured." }, { status: 503 });

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest();
  let received;
  try { received = Buffer.from(signature, "hex"); } catch { received = Buffer.alloc(0); }
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
    return NextResponse.json({ success: false, message: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody);
    if (!["payment.captured", "order.paid"].includes(event.event)) return NextResponse.json({ success: true, ignored: true });
    const payment = event.payload?.payment?.entity;
    const order = event.payload?.order?.entity;
    const orderId = payment?.order_id || order?.id;
    if (!orderId) return NextResponse.json({ success: true, ignored: true });

    const record = await StorefrontOrders.findOne({ where: { razorpayOrderId: orderId } });
    if (!record) return NextResponse.json({ success: true, ignored: true });
    const paidAmount = payment?.amount ?? order?.amount_paid;
    const currency = payment?.currency ?? order?.currency;
    if (paidAmount == null || Number(paidAmount) !== Number(record.amount) || currency !== record.currency) {
      return NextResponse.json({ success: false, message: "Payment amount or currency does not match." }, { status: 400 });
    }
    if (record.paymentStatus !== "PAID") {
      await record.update({ paymentStatus: "PAID", razorpayPaymentId: payment?.id || record.razorpayPaymentId || null, paidAt: new Date() });
    }
    let whatsappStatus = record.whatsappStatus || "NOT_CONFIGURED";
    if (record.whatsappStatus !== "SENT") {
      try {
        await record.update({ whatsappStatus: "SENDING" });
        const message = await sendOrderConfirmationWhatsApp(record);
        if (message) {
          await record.update({ whatsappStatus: "SENT", whatsappMessageSid: message.sid, whatsappSentAt: new Date() });
          whatsappStatus = "SENT";
        } else {
          await record.update({ whatsappStatus: "NOT_CONFIGURED" });
          whatsappStatus = "NOT_CONFIGURED";
        }
      } catch (error) {
        await record.update({ whatsappStatus: "FAILED", whatsappError: String(error.message || "WhatsApp send failed.").slice(0, 300) });
        console.error("Unable to send storefront WhatsApp order confirmation:", error.message);
        whatsappStatus = "FAILED";
      }
    } else whatsappStatus = "SENT";
    return NextResponse.json({ success: true, whatsappStatus });
  } catch (error) {
    console.error("Unable to process Razorpay webhook:", error.message);
    return NextResponse.json({ success: false, message: "Could not process webhook." }, { status: 500 });
  }
}
