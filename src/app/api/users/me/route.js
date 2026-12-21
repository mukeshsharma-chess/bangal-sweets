import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { verifyAdminAuth } from "@/authentication/auth";

const { Users } = models;

export async function GET(request) {
  const unauthorized = await verifyAdminAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const user = await Users.findByPk(request.user.id);
    if (!user) {
      return NextResponse.json({ message: "Administrator account not found." }, { status: 404 });
    }

    const { password, passwordHash, password_hash, ...profile } = user;
    return NextResponse.json({ data: profile });
  } catch (error) {
    console.error("Could not fetch administrator profile:", error.message);
    return NextResponse.json({ message: "Could not fetch administrator data." }, { status: 500 });
  }
}
