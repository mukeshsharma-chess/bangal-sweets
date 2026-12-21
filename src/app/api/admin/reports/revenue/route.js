import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/authentication/auth";
import models from "@/models/index.js";

const { StorefrontOrders } = models;
const DAY = 24 * 60 * 60 * 1000;
const INDIA_OFFSET = 5.5 * 60 * 60 * 1000;

function subtractMonths(date, months) {
  const result = new Date(date);
  const originalDay = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() - months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(originalDay, lastDay));
  return result;
}

export async function GET(request) {
  const unauthorized = await verifyAdminAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const now = new Date();
    const indiaNow = new Date(now.getTime() + INDIA_OFFSET);
    const indiaDayStart = new Date(Date.UTC(indiaNow.getUTCFullYear(), indiaNow.getUTCMonth(), indiaNow.getUTCDate()) - INDIA_OFFSET);
    const ranges = [
      { key: "day", label: "Today", from: indiaDayStart },
      { key: "week", label: "Last 7 days", from: new Date(now.getTime() - 7 * DAY) },
      { key: "month", label: "Last 1 month", from: subtractMonths(now, 1) },
      { key: "quarter", label: "Last 3 months", from: subtractMonths(now, 3) },
      { key: "halfYear", label: "Last 6 months", from: subtractMonths(now, 6) },
      { key: "year", label: "Last 1 year", from: subtractMonths(now, 12) },
    ];

    const collection = await StorefrontOrders.collection();
    const [result] = await collection.aggregate([
      { $match: { paymentStatus: "PAID" } },
      { $addFields: { reportDate: { $ifNull: ["$paidAt", "$createdAt"] } } },
      { $facet: Object.fromEntries(ranges.map(({ key, from }) => [key, [
        { $match: { reportDate: { $gte: from, $lte: now } } },
        { $group: { _id: null, orders: { $sum: 1 }, amountPaise: { $sum: { $ifNull: ["$amount", 0] } } } },
      ]])) },
    ]).toArray();

    const data = Object.fromEntries(ranges.map(({ key, label, from }) => {
      const totals = result?.[key]?.[0] || { orders: 0, amountPaise: 0 };
      return [key, { label, from, to: now, orders: totals.orders, amountPaise: totals.amountPaise }];
    }));
    return NextResponse.json({ data, currency: "INR", measuredAt: now });
  } catch (error) {
    console.error("Could not fetch CMS revenue report:", error.message);
    return NextResponse.json({ message: "Could not fetch the sales report." }, { status: 500 });
  }
}
