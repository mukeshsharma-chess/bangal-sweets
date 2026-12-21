import { NextResponse } from "next/server";
import models from "@/models/index.js";
import { getStorefrontUser } from "@/lib/storefront-auth";
import { getLiveProductBySlug } from "@/bhavana/lib/live-catalog";

const { StorefrontOrders, StorefrontProductReviews } = models;

function reviewHasProduct(order, slug) {
  return Array.isArray(order.items) && order.items.some((item) => item.productSlug === slug);
}

function publicReview(review) {
  return {
    id: review.id,
    name: review.customerName || "Customer",
    rating: review.rating,
    message: review.message,
    createdAt: review.createdAt,
    verifiedPurchase: true,
  };
}

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    const product = await getLiveProductBySlug(slug);
    if (!product) return NextResponse.json({ success: false, message: "Product not found." }, { status: 404 });

    const reviews = await StorefrontProductReviews.findAll({ where: { productSlug: slug }, order: [["createdAt", "DESC"]], limit: 100 });
    const customer = getStorefrontUser(request);
    let hasPurchased = false;
    let customerReview = null;
    if (customer) {
      const orders = await StorefrontOrders.findAll({ where: { customerId: customer.id, paymentStatus: "PAID" } });
      hasPurchased = orders.some((order) => reviewHasProduct(order, slug));
      customerReview = reviews.find((review) => String(review.customerId) === String(customer.id)) || null;
    }

    return NextResponse.json({
      success: true,
      reviews: reviews.map(publicReview),
      canReview: hasPurchased,
      hasReviewed: Boolean(customerReview),
      customerReview: customerReview ? publicReview(customerReview) : null,
    });
  } catch (error) {
    console.error("Unable to load storefront product reviews:", error.message);
    return NextResponse.json({ success: false, message: "Could not load reviews right now." }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const customer = getStorefrontUser(request);
  if (!customer) return NextResponse.json({ success: false, message: "Sign in to review this product." }, { status: 401 });

  try {
    const { slug } = await params;
    const product = await getLiveProductBySlug(slug);
    if (!product) return NextResponse.json({ success: false, message: "Product not found." }, { status: 404 });

    const body = await request.json();
    const rating = Number(body.rating);
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, message: "Choose a rating from 1 to 5 stars." }, { status: 400 });
    }
    if (!message || message.length > 1200) {
      return NextResponse.json({ success: false, message: "Write a review of 1 to 1200 characters." }, { status: 400 });
    }

    const orders = await StorefrontOrders.findAll({ where: { customerId: customer.id, paymentStatus: "PAID" }, order: [["createdAt", "DESC"]] });
    const order = orders.find((entry) => reviewHasProduct(entry, slug));
    if (!order) return NextResponse.json({ success: false, message: "You can review this product after buying it." }, { status: 403 });

    const current = await StorefrontProductReviews.findOne({ where: { productSlug: slug, customerId: customer.id } });
    const values = {
      productSlug: slug,
      productName: product.name,
      category: product.category,
      customerId: customer.id,
      customerName: customer.name || "Customer",
      orderId: order.id,
      rating,
      message,
      verifiedPurchase: true,
    };
    const saved = current ? await current.update(values) : await StorefrontProductReviews.create(values);
    return NextResponse.json({ success: true, review: publicReview(saved), updated: Boolean(current) }, { status: current ? 200 : 201 });
  } catch (error) {
    console.error("Unable to save storefront product review:", error.message);
    return NextResponse.json({ success: false, message: "Could not save your review right now." }, { status: 500 });
  }
}
