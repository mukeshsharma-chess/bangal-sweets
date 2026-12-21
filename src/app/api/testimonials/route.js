

import db from "@/models";
import { verifyAuth } from "@/authentication/auth";

function validateTestimonial(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const rating = body?.rating === "" || body?.rating == null ? null : Number(body.rating);
  const errors = [];
  if (!name) errors.push("Name is required.");
  if (!message) errors.push("Review text is required.");
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) errors.push("Rating must be a whole number from 1 to 5.");
  if (body?.designation !== undefined && typeof body.designation !== "string") errors.push("Designation must be text.");
  if (body?.product !== undefined && typeof body.product !== "string") errors.push("Product must be text.");
  if (body?.image !== undefined && typeof body.image !== "string") errors.push("Image must be a URL string.");
  if (body?.isPublished !== undefined && typeof body.isPublished !== "boolean") errors.push("Publish status must be true or false.");
  if (errors.length) return { errors };
  return {
    value: {
      name,
      message,
      rating,
      designation: typeof body.designation === "string" ? body.designation.trim() : "",
      product: typeof body.product === "string" ? body.product.trim() : "",
      image: typeof body.image === "string" ? body.image.trim() : "",
      isPublished: body.isPublished === true,
    },
  };
}

export async function GET(request) {
  try {
    const includeUnpublished = new URL(request.url).searchParams.get("all") === "true";
    if (includeUnpublished) {
      const unauthorized = await verifyAuth(request);
      if (unauthorized) return unauthorized;
    }
    const data = await db.testimonials.findAll({
      where: includeUnpublished ? {} : { isPublished: true },
      order: [["createdAt", "DESC"]],
    });
    return Response.json({ data });
  } catch (error) {
    return Response.json({ message: "Could not load reviews.", error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const unauthorized = await verifyAuth(req);
    if (unauthorized) return unauthorized;
    const body = await req.json();
    const { value, errors } = validateTestimonial(body);
    if (errors) return Response.json({ message: "Invalid review.", errors }, { status: 400 });
    const newTestimonial = await db.testimonials.create(value);
    return Response.json({ data: newTestimonial }, { status: 201 });
  } catch (error) {
    return Response.json({ message: "Could not save review.", error: error.message }, { status: 500 });
  }
}
