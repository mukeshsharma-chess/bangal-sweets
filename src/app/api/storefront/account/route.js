import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import models from "@/models/index.js";
import { getStorefrontUser } from "@/lib/storefront-auth";

const { Users, StorefrontOrders } = models;

function publicOrder(order) {
  return {
    id: order.id,
    orderNumber: order.razorpayOrderId,
    paymentId: order.razorpayPaymentId,
    paymentMethod: order.paymentMethod,
    amount: order.amount,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge || 0,
    deliveryDistanceKm: order.deliveryDistanceKm || null,
    currency: order.currency,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    items: order.items || [],
    deliveryAddress: order.deliveryAddress || null,
  };
}

export async function GET(request) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to view your account." }, { status: 401 });
  try {
    const url = new URL(request.url);
    const requestedPage = Number.parseInt(url.searchParams.get("ordersPage") || "1", 10);
    const page = Number.isInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
    const limit = 10;
    const where = { customerId: customer.id };
    const user = await Users.findByPk(customer.id);
    if (!user) return NextResponse.json({ success: false, message: "Customer account was not found." }, { status: 404 });
    const [totalOrders, orders] = await Promise.all([
      StorefrontOrders.count({ where }),
      StorefrontOrders.findAll({ where, order: [["createdAt", "DESC"]], offset: (page - 1) * limit, limit }),
    ]);
    return NextResponse.json({ success: true, user: { id: user.id, name: user.name, phone: user.phone }, orders: orders.map(publicOrder), pagination: { page, limit, total: totalOrders, totalPages: Math.ceil(totalOrders / limit) } });
  } catch (error) {
    console.error("Unable to load storefront account:", error.message);
    return NextResponse.json({ success: false, message: "Could not load your account right now." }, { status: 500 });
  }
}

export async function PATCH(request) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Please sign in to update your account." }, { status: 401 });
  try {
    const { name } = await request.json();
    const normalizedName = typeof name === "string" ? name.trim() : "";
    if (normalizedName.length < 2 || normalizedName.length > 80) {
      return NextResponse.json({ success: false, message: "Name must be between 2 and 80 characters." }, { status: 400 });
    }
    const user = await Users.findByPk(customer.id);
    if (!user) return NextResponse.json({ success: false, message: "Customer account was not found." }, { status: 404 });
    await user.update({ name: normalizedName });
    const token = jwt.sign({ id: user.id, phone: user.phone, name: normalizedName, roles: user.roles || ["customer"] }, process.env.JWT_SECRET, { expiresIn: "30d" });
    return NextResponse.json({ success: true, token, user: { id: user.id, name: normalizedName, phone: user.phone } });
  } catch (error) {
    console.error("Unable to update storefront account:", error.message);
    return NextResponse.json({ success: false, message: "Could not save your profile right now." }, { status: 500 });
  }
}
