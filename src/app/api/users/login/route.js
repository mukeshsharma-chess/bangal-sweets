import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import models from "@/models/index.js";

const { Users } = models;

function getAdminRoles(user) {
  const values = [user.roles, user.role].flatMap((value) => Array.isArray(value) ? value : [value]);
  return values.map((role) => String(role || "").trim().toLowerCase()).filter((role) => role === "admin" || role === "superadmin");
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!email || !password) {
      return NextResponse.json({ status: 400, message: "Email and password are required." }, { status: 400 });
    }
    if (!process.env.JWT_SECRET) {
      return NextResponse.json({ status: 503, message: "Admin login is not configured on the server." }, { status: 503 });
    }

    const user = await Users.findOne({ where: { email } });
    const storedPassword = user?.passwordHash || user?.password_hash || user?.password;
    const passwordMatches = typeof storedPassword === "string" && storedPassword.length > 0
      ? await bcrypt.compare(password, storedPassword).catch(() => false)
      : false;
    if (!user || !passwordMatches) {
      return NextResponse.json({ status: 401, message: "Email or password is incorrect." }, { status: 401 });
    }

    const roles = getAdminRoles(user);
    if (!roles.length) {
      return NextResponse.json({ status: 403, message: "This account does not have administrator access." }, { status: 403 });
    }

    const safeUser = { id: user.id, name: user.name, email: user.email, roles };
    const token = jwt.sign(safeUser, process.env.JWT_SECRET, { expiresIn: "12h" });
    return NextResponse.json({ status: 200, message: "Login successful.", token, user: safeUser });
  } catch (error) {
    console.error("Admin login failed:", error.message);
    return NextResponse.json({ status: 500, message: "Could not complete login. Please try again." }, { status: 500 });
  }
}
