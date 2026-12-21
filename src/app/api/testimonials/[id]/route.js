import db from "@/models";
import { verifyAuth } from "@/authentication/auth";

function validate(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const rating = body?.rating === "" || body?.rating == null ? null : Number(body.rating);
  const errors = [];
  if (!name) errors.push("Name is required.");
  if (!message) errors.push("Review text is required.");
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) errors.push("Rating must be a whole number from 1 to 5.");
  if (body?.isPublished !== undefined && typeof body.isPublished !== "boolean") errors.push("Publish status must be true or false.");
  if (errors.length) return { errors };
  return { value: {
    name,
    message,
    rating,
    designation: typeof body.designation === "string" ? body.designation.trim() : "",
    product: typeof body.product === "string" ? body.product.trim() : "",
    image: typeof body.image === "string" ? body.image.trim() : "",
    isPublished: body.isPublished === true,
  } };
}

export async function PUT(request, { params }) {
  try {
    const unauthorized = await verifyAuth(request);
    if (unauthorized) return unauthorized;
    const { id } = await params;
    const existing = await db.testimonials.findByPk(id);
    if (!existing) return Response.json({ message: "Review not found." }, { status: 404 });
    const { value, errors } = validate(await request.json());
    if (errors) return Response.json({ message: "Invalid review.", errors }, { status: 400 });
    await existing.update(value);
    return Response.json({ data: existing });
  } catch (error) {
    return Response.json({ message: "Could not update review.", error: error.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const unauthorized = await verifyAuth(_request);
    if (unauthorized) return unauthorized;
    const { id } = await params;
    const existing = await db.testimonials.findByPk(id);
    if (!existing) return Response.json({ message: "Review not found." }, { status: 404 });
    await existing.destroy();
    return Response.json({ message: "Review deleted." });
  } catch (error) {
    return Response.json({ message: "Could not delete review.", error: error.message }, { status: 500 });
  }
}
