import { NextResponse } from "next/server";
import crypto from "node:crypto";
import twilio from "twilio";
import jwt from "jsonwebtoken";
import models from "@/models/index.js";
import { normalizeIndianPhone } from "@/lib/storefront-auth";

const { Users, StorefrontOtps } = models;

export async function POST(request) {
  try {
    const body = await request.json();
    const { phone, code, registrationToken } = body;
    const normalizedName = typeof body.name === "string" ? body.name.trim() : "";
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, JWT_SECRET } = process.env;
    const TWILIO_VERIFY_SID = process.env.TWILIO_VERIFY_SERVICE_SID || process.env.TWILIO_VERIFY_SID;
    if (!JWT_SECRET) return NextResponse.json({ success: false, message: "Customer login is not configured on the server." }, { status: 503 });

    if (registrationToken) {
      if (normalizedName.length < 2 || normalizedName.length > 80) {
        return NextResponse.json({ success: false, message: "Enter a name between 2 and 80 characters." }, { status: 400 });
      }
      let registration;
      try { registration = jwt.verify(registrationToken, JWT_SECRET); } catch {
        return NextResponse.json({ success: false, message: "Your verification expired. Please verify your mobile number again." }, { status: 401 });
      }
      if (registration.purpose !== "customer-registration" || !registration.phone) {
        return NextResponse.json({ success: false, message: "Mobile verification is required before registration." }, { status: 401 });
      }
      const user = await Users.findOne({ where: { phone: registration.phone } }) || await Users.create({ name: normalizedName, phone: registration.phone, roles: ["customer"], createdAt: new Date() });
      const token = jwt.sign({ id: user.id, phone: registration.phone, name: user.name, roles: user.roles || ["customer"] }, JWT_SECRET, { expiresIn: "30d" });
      return NextResponse.json({ success: true, token, user: { id: user.id, name: user.name, phone: registration.phone } });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    if (!normalizedPhone || !/^\d{4,8}$/.test(String(code || ""))) {
      return NextResponse.json({ success: false, message: "Enter a valid mobile number and the OTP." }, { status: 400 });
    }

    if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_VERIFY_SID) {
      const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
      const result = await client.verify.v2.services(TWILIO_VERIFY_SID).verificationChecks.create({ to: normalizedPhone, code: String(code) });
      if (result.status !== "approved") return NextResponse.json({ success: false, message: "That OTP is not valid. Please try again." }, { status: 400 });
    } else {
      if (process.env.NODE_ENV === "production") return NextResponse.json({ success: false, message: "Mobile OTP delivery is not configured on the server." }, { status: 503 });
      const otp = await StorefrontOtps.findOne({ where: { phone: normalizedPhone } });
      if (!otp || otp.used || new Date(otp.expiresAt).getTime() < Date.now()) {
        return NextResponse.json({ success: false, message: "That OTP has expired. Request a new code." }, { status: 400 });
      }
      if (Number(otp.attempts || 0) >= 5) return NextResponse.json({ success: false, message: "Too many incorrect attempts. Request a new code." }, { status: 429 });
      const actualHash = crypto.createHash("sha256").update(`${normalizedPhone}:${String(code)}:${JWT_SECRET || "local-storefront-otp"}`).digest();
      const expectedHash = Buffer.from(otp.otpHash, "hex");
      const matches = actualHash.length === expectedHash.length && crypto.timingSafeEqual(actualHash, expectedHash);
      if (!matches) {
        await otp.update({ attempts: Number(otp.attempts || 0) + 1 });
        return NextResponse.json({ success: false, message: "That OTP is not valid. Please try again." }, { status: 400 });
      }
      await otp.update({ used: true, otpHash: null });
    }

    const user = await Users.findOne({ where: { phone: normalizedPhone } });
    if (!user) {
      const nextRegistrationToken = jwt.sign({ purpose: "customer-registration", phone: normalizedPhone }, JWT_SECRET, { expiresIn: "10m" });
      return NextResponse.json({ success: true, registrationRequired: true, registrationToken: nextRegistrationToken });
    }
    const token = jwt.sign({ id: user.id, phone: normalizedPhone, name: user.name, roles: user.roles || ["customer"] }, JWT_SECRET, { expiresIn: "30d" });
    return NextResponse.json({ success: true, token, user: { id: user.id, name: user.name, phone: normalizedPhone } });
  } catch (error) {
    console.error("Unable to verify storefront login OTP:", error.message);
    return NextResponse.json({ success: false, message: "Could not verify the OTP. Please request a new code." }, { status: 502 });
  }
}
