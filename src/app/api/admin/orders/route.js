import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { verifyAdminAuth } from "@/authentication/auth";
import { getAllLiveProducts } from "@/bhavana/lib/live-catalog";

const { StorefrontOrders } = models;
const allowedPageSizes = new Set([25, 50, 100, 200]);

export async function GET(request) {
  const unauthorized = await verifyAdminAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const url = new URL(request.url);
    const parsedPage = Number.parseInt(url.searchParams.get("page") || "1", 10);
    const requestedLimit = Number.parseInt(url.searchParams.get("limit") || "25", 10);
    const requestedStatus = String(url.searchParams.get("status") || "all").toLowerCase();
    if (!["all", "paid", "failed", "pending"].includes(requestedStatus)) {
      return NextResponse.json({ message: "status must be all, paid, failed, or pending." }, { status: 400 });
    }
    const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit = allowedPageSizes.has(requestedLimit) ? requestedLimit : 25;
    const where = requestedStatus === "all" ? {} : { paymentStatus: requestedStatus.toUpperCase() };
    const [total, orders] = await Promise.all([
      StorefrontOrders.count({ where }),
      StorefrontOrders.findAll({ where, order: [["createdAt", "DESC"]], offset: (page - 1) * limit, limit }),
    ]);
    const collection = await StorefrontOrders.collection();
    const groupedTotals = await collection.aggregate([
      { $group: { _id: "$paymentStatus", count: { $sum: 1 }, amount: { $sum: { $ifNull: ["$amount", 0] } } } },
    ]).toArray();
    const totalsByStatus = Object.fromEntries(groupedTotals.map((item) => [item._id, { count: item.count, amount: item.amount }]));
    const allSummary = groupedTotals.reduce((result, item) => ({ count: result.count + item.count, amount: result.amount + item.amount }), { count: 0, amount: 0 });
    const productSlugs = new Set(orders.flatMap((order) => (order.items || []).map((item) => item.productSlug).filter(Boolean)));
    const catalog = productSlugs.size ? await getAllLiveProducts() : [];
    const imageBySlug = new Map(catalog.filter((product) => productSlugs.has(product.slug)).map((product) => [product.slug, product.imageUrl || null]));
    const totalPages = Math.ceil(total / limit);
    return NextResponse.json({
      data: orders.map(({ _id, ...order }) => ({
        ...order,
        items: (order.items || []).map((item) => ({ ...item, imageUrl: item.imageUrl || imageBySlug.get(item.productSlug) || null })),
      })),
      pagination: { page, limit, total, totalPages, hasPreviousPage: page > 1, hasNextPage: page < totalPages },
      summary: {
        all: allSummary,
        paid: totalsByStatus.PAID || { count: 0, amount: 0 },
        failed: totalsByStatus.FAILED || { count: 0, amount: 0 },
        pending: totalsByStatus.PENDING || { count: 0, amount: 0 },
      },
    });
  } catch (error) {
    console.error("Could not fetch CMS order history:", error.message);
    return NextResponse.json({ message: "Could not fetch order history." }, { status: 500 });
  }
}
