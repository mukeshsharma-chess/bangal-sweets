import { Router } from 'express';
import models from '../models/index.js';
import { requireAdmin } from '../middleware/require-admin.js';

const router = Router();
const { banners } = models;
const allowedCategories = new Set(['sweets', 'namkeen']);

function validateBanner(body = {}) {
  const errors = [];
  const category = typeof body.category === 'string' ? body.category.trim().toLowerCase() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
  const subtitle = body.subtitle === undefined ? '' : body.subtitle;
  const mobileImageUrl = body.mobileImageUrl === undefined ? '' : body.mobileImageUrl;
  const link = body.link === undefined ? '' : body.link;
  const buttonText = body.buttonText === undefined ? '' : body.buttonText;

  if (!allowedCategories.has(category)) errors.push('category must be sweets or namkeen');
  if (!title) errors.push('title is required');
  if (!imageUrl) errors.push('imageUrl is required');
  for (const [field, value] of Object.entries({ subtitle, mobileImageUrl, link, buttonText })) {
    if (typeof value !== 'string') errors.push(`${field} must be a string`);
  }
  if (body.isActive !== undefined && typeof body.isActive !== 'boolean') errors.push('isActive must be a boolean');
  if (body.sortOrder !== undefined && (!Number.isInteger(Number(body.sortOrder)) || Number(body.sortOrder) < 0)) {
    errors.push('sortOrder must be a non-negative integer');
  }
  if (errors.length) return { errors };

  return {
    value: {
      category,
      title,
      subtitle: subtitle.trim(),
      imageUrl,
      mobileImageUrl: mobileImageUrl.trim(),
      link: link.trim(),
      buttonText: buttonText.trim(),
      isActive: body.isActive ?? true,
      sortOrder: Number(body.sortOrder ?? 0),
    },
  };
}

function validCategoryQuery(req, res) {
  const category = req.query.category === undefined ? undefined : String(req.query.category).toLowerCase();
  if (category !== undefined && !allowedCategories.has(category)) {
    res.status(400).json({ message: 'category must be sweets or namkeen' });
    return null;
  }
  return category;
}

// Public banner feed: only active banners are returned.
router.get('/', async (req, res, next) => {
  try {
    const category = validCategoryQuery(req, res);
    if (category === null) return;
    const where = { isActive: true };
    if (category) where.category = category;
    const data = await banners.findAll({ where, order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']] });
    return res.json({ data });
  } catch (error) { return next(error); }
});

// CMS feed: includes active and inactive banners.
router.get('/admin', requireAdmin, async (req, res, next) => {
  try {
    const category = validCategoryQuery(req, res);
    if (category === null) return;
    const where = category ? { category } : {};
    const data = await banners.findAll({ where, order: [['sortOrder', 'ASC'], ['createdAt', 'DESC']] });
    return res.json({ data });
  } catch (error) { return next(error); }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const { value, errors } = validateBanner(req.body);
    if (errors) return res.status(400).json({ message: 'Invalid banner', errors });
    const data = await banners.create(value);
    return res.status(201).json({ message: 'Banner created', data });
  } catch (error) { return next(error); }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const current = await banners.findByPk(req.params.id);
    if (!current) return res.status(404).json({ message: 'Banner not found' });
    const { value, errors } = validateBanner({ ...current, ...(req.body || {}) });
    if (errors) return res.status(400).json({ message: 'Invalid banner', errors });
    await current.update(value);
    return res.json({ message: 'Banner updated', data: current });
  } catch (error) { return next(error); }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const current = await banners.findByPk(req.params.id);
    if (!current) return res.status(404).json({ message: 'Banner not found' });
    await current.destroy();
    return res.json({ message: 'Banner deleted' });
  } catch (error) { return next(error); }
});

export default router;
