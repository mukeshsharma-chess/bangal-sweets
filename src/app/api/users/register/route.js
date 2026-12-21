import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import models from "@/models/index.js";
import { verifyAdminAuth } from "@/authentication/auth";

const { Users } = models;

function rolesFor(user) {
  return [user?.roles, user?.role]
    .flatMap((value) => Array.isArray(value) ? value : [value])
    .map((value) => String(value || "").trim().toLowerCase());
}

function validBootstrapSecret(provided, expected) {
  if (typeof provided !== "string" || !expected) return false;
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return providedBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(providedBuffer, expectedBuffer);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const role = typeof body.role === "string" ? body.role.trim().toLowerCase() : "";

    if (!name || !email || !password || !phone || !["admin", "superadmin"].includes(role)) {
      return NextResponse.json({ status: 400, message: "Enter name, email, password, phone, and a valid CMS role." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ status: 400, message: "Password must be at least 8 characters." }, { status: 400 });
    }
    if (!process.env.JWT_SECRET) {
      return NextResponse.json({ status: 503, message: "Admin registration is not configured on the server." }, { status: 503 });
    }
    if (await Users.findOne({ where: { email } })) {
      return NextResponse.json({ status: 409, message: "An account with this email already exists." }, { status: 409 });
    }

    const existingUsers = await Users.findAll({ attributes: ["roles", "role"] });
    const hasSuperadmin = existingUsers.some((user) => rolesFor(user).includes("superadmin"));
    let authorizedSuperadmin = false;
    if (hasSuperadmin) {
      const unauthorized = await verifyAdminAuth(request);
      if (unauthorized) return unauthorized;
      authorizedSuperadmin = rolesFor(request.user).includes("superadmin");
    } else {
      authorizedSuperadmin = role === "superadmin"
        && validBootstrapSecret(body.bootstrapSecret, process.env.ADMIN_BOOTSTRAP_SECRET);
    }
    if (!authorizedSuperadmin) {
      return NextResponse.json({ status: 403, message: hasSuperadmin
        ? "Only a superadmin can create CMS accounts."
        : "Initial superadmin setup requires the configured bootstrap secret." }, { status: 403 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await Users.create({ name, email, phone, passwordHash, roles: [role] });
    return NextResponse.json({
      status: 200,
      message: role === "superadmin" ? "Superadmin account created." : "Admin account created.",
      data: { id: user.id, name: user.name, email: user.email, phone: user.phone, roles: user.roles },
    });
  } catch (error) {
    console.error("Admin registration failed:", error.message);
    return NextResponse.json({ status: 500, message: "Could not create the CMS account. Please try again." }, { status: 500 });
  }
}
