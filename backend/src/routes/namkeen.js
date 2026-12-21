import { readFile } from 'node:fs/promises';
import { Router } from 'express';
import models from '../models/index.js';
import { requireAdmin } from '../middleware/require-admin.js';

const router = Router();
const { namkeen } = models;
const categoriesUrl = new URL('../../../src/bhavana/data/namkeen-categories.json', import.meta.url);

async function getCategories() {
  const contents = await readFile(categoriesUrl, 'utf8');
  return JSON.parse(contents).categories;
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function publicNamkeen(namkeen) {
  if (!namkeen) return namkeen;
  const data = { ...namkeen };
  delete data.shortDescription;
  delete data.subcategory;
  data.title = data.name;
  return data;
}

function validateNamkeen(body, categories) {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const title = name;
  const categorySlug = typeof body.categorySlug === 'string' ? body.categorySlug.trim() : '';
  const category = categories.find((item) => item.slug === categorySlug);
  const tag = typeof body.tag === 'string' && body.tag.trim() ? body.tag.trim() : category?.name;

  if (!name) errors.push('name is required');
  if (!category) errors.push(`categorySlug must be one of: ${categories.map((item) => item.slug).join(', ')}`);
  if (body.tag !== undefined && typeof body.tag !== 'string') errors.push('tag must be a string');
  if (body.bestSeller !== undefined && typeof body.bestSeller !== 'boolean') errors.push('bestSeller must be a boolean');
  if (body.customPackaging !== undefined && typeof body.customPackaging !== 'boolean') errors.push('customPackaging must be a boolean');
  if (body.packaging !== undefined && (!Array.isArray(body.packaging) || body.packaging.some((pack) => !pack || typeof pack !== 'object' || typeof pack.label !== 'string' || !Number.isFinite(Number(pack.price)) || Number(pack.price) < 0))) {
    errors.push('packaging must be an array of { label, price } with a non-negative price');
  }
  if (body.gallery !== undefined && (!Array.isArray(body.gallery) || body.gallery.some((item) => typeof item !== 'string'))) {
    errors.push('gallery must be an array of strings');
  }
  if (errors.length) return { errors };

  const optional = { ...body };
  delete optional.name;
  delete optional.title;
  delete optional.categorySlug;
  delete optional.shortDescription;
  delete optional.subcategory;
  return {
    value: {
      ...optional,
      name,
      title,
      slug: typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : slugify(name),
      category: 'Namkeen',
      bestSeller: body.bestSeller === true,
      customPackaging: body.customPackaging === true,
      tag,
      categorySlug: category.slug,
      art: body.art || category.productArt,
      packaging: (body.packaging || []).map((pack, index) => ({ ...pack, id: String(index + 1), price: Number(pack.price) })),
      gallery: body.gallery || ['main', 'closeup', 'packaging'],
    },
  };
}

router.get('/categories', async (_req, res, next) => {
  try { res.json({ data: await getCategories() }); } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.category) where.categorySlug = String(req.query.category);
    const rows = await namkeen.findAll({ where, order: [['name', 'ASC']] });
    const search = String(req.query.search || '').trim().toLowerCase();
    const filtered = search ? rows.filter((item) => [item.name, item.title, item.description].some((value) => String(value || '').toLowerCase().includes(search))) : rows;
    res.json({ data: filtered.map(publicNamkeen) });
  } catch (error) { next(error); }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const categories = await getCategories();
    const { value, errors } = validateNamkeen(req.body || {}, categories);
    if (errors) return res.status(400).json({ message: 'Invalid namkeen', errors });
    if (await namkeen.findOne({ where: { slug: value.slug } })) return res.status(409).json({ message: 'A namkeen with this slug already exists' });
    const data = await namkeen.create(value);
    return res.status(201).json({ message: 'Namkeen created', data });
  } catch (error) { return next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const data = publicNamkeen(await namkeen.findByPk(req.params.id) || await namkeen.findOne({ where: { slug: req.params.id } }));
    if (!data) return res.status(404).json({ message: 'Namkeen not found' });
    return res.json({ data });
  } catch (error) { return next(error); }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const current = await namkeen.findByPk(req.params.id);
    if (!current) return res.status(404).json({ message: 'Namkeen not found' });
    const categories = await getCategories();
    const input = { ...current, ...(req.body || {}) };
    const { value, errors } = validateNamkeen(input, categories);
    if (errors) return res.status(400).json({ message: 'Invalid namkeen', errors });
    const existing = await namkeen.findOne({ where: { slug: value.slug } });
    if (existing && existing.id !== current.id) return res.status(409).json({ message: 'A namkeen with this slug already exists' });
    await current.update(value);
    const collection = await namkeen.collection();
    await collection.updateOne({ id: current.id }, { $unset: { shortDescription: '', subcategory: '' } });
    return res.json({ message: 'Namkeen updated', data: publicNamkeen(current) });
  } catch (error) { return next(error); }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const current = await namkeen.findByPk(req.params.id);
    if (!current) return res.status(404).json({ message: 'Namkeen not found' });
    await current.destroy();
    return res.json({ message: 'Namkeen deleted' });
  } catch (error) { return next(error); }
});

export default router;
