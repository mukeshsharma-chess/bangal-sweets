import { NextResponse } from "next/server";
import twilio from "twilio";
import crypto from "node:crypto";
import models from "@/models/index.js";
import { normalizeIndianPhone } from "@/lib/storefront-auth";

const { StorefrontOtps } = models;

export async function POST(request) {
  try {
    const { phone } = await request.json();
    const normalizedPhone = normalizeIndianPhone(phone);
    if (!normalizedPhone) {
      return NextResponse.json({ success: false, message: "Enter a valid mobile number." }, { status: 400 });
    }
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN } = process.env;
    const TWILIO_VERIFY_SID = process.env.TWILIO_VERIFY_SERVICE_SID || process.env.TWILIO_VERIFY_SID;
    const channel = process.env.TWILIO_OTP_CHANNEL || "whatsapp";
    if (!["whatsapp", "sms"].includes(channel)) {
      return NextResponse.json({ success: false, message: "TWILIO_OTP_CHANNEL must be whatsapp or sms." }, { status: 503 });
    }
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_VERIFY_SID) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ success: false, message: "Mobile OTP delivery is not configured on the server." }, { status: 503 });
      }
      const testOtp = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
      const otpHash = crypto.createHash("sha256").update(`${normalizedPhone}:${testOtp}:${process.env.JWT_SECRET || "local-storefront-otp"}`).digest("hex");
      const existing = await StorefrontOtps.findOne({ where: { phone: normalizedPhone } });
      const values = { otpHash, expiresAt: new Date(Date.now() + 5 * 60 * 1000), attempts: 0, used: false, updatedAt: new Date() };
      if (existing) await existing.update(values);
      else await StorefrontOtps.create({ phone: normalizedPhone, ...values });
      return NextResponse.json({ success: true, status: "pending", phone: normalizedPhone, testOtp, testMode: true });
    }
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    const verification = await client.verify.v2.services(TWILIO_VERIFY_SID).verifications.create({ to: normalizedPhone, channel });
    return NextResponse.json({ success: true, status: verification.status, channel, phone: normalizedPhone });
  } catch (error) {
    const providerCode = Number(error.code) || null;
    console.error("Unable to send storefront login OTP:", {
      providerCode,
      providerStatus: error.status || null,
      message: error.message,
    });
    let message = "Could not send the OTP. Check the phone number and try again.";
    if (providerCode === 60428 || providerCode === 68008) {
      message = "WhatsApp OTP is not configured for this Twilio Verify Service. Add a WhatsApp sender and its Messaging Service in the Verify Service settings.";
    } else if (providerCode === 60223) {
      message = "WhatsApp delivery is disabled for this Twilio Verify Service. Enable the WhatsApp channel in the service settings.";
    } else if (providerCode === 20003) {
      message = "Twilio authentication failed. Check the Account SID and Auth Token in the root .env file.";
    } else if (providerCode === 20404) {
      message = "Twilio could not find the Verify Service. Check TWILIO_VERIFY_SERVICE_SID in the root .env file.";
    }
    return NextResponse.json({ success: false, message, ...(providerCode ? { providerCode } : {}) }, { status: 502 });
  }
}
