import db from '@/models';

export async function getPublishedTestimonials(limit = 3) {
  try {
    return await db.testimonials.findAll({
      where: { isPublished: true },
      order: [['createdAt', 'DESC']],
      limit,
    });
  } catch {
    return [];
  }
}
