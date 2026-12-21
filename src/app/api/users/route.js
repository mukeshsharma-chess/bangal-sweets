import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { verifyAdminAuth } from "@/authentication/auth";

const { Users } = models;

function rolesFor(user) {
  return [user?.roles, user?.role]
    .flatMap((value) => Array.isArray(value) ? value : [value])
    .map((value) => String(value || "").trim().toLowerCase());
}

export async function GET(request) {
  const unauthorized = await verifyAdminAuth(request);
  if (unauthorized) return unauthorized;
  if (!rolesFor(request.user).includes("superadmin")) {
    return NextResponse.json({ message: "Only a superadmin can view CMS user records." }, { status: 403 });
  }

  try {
    const records = await Users.findAll({ order: [["createdAt", "DESC"]] });
    const data = records
      .filter((user) => rolesFor(user).some((role) => role === "admin" || role === "superadmin"))
      .map(({ password, passwordHash, password_hash, ...user }) => ({ ...user, roles: rolesFor(user) }));
    return NextResponse.json({ data, total: data.length });
  } catch (error) {
    console.error("Could not fetch CMS user records:", error.message);
    return NextResponse.json({ message: "Could not fetch CMS user records." }, { status: 500 });
  }
}
