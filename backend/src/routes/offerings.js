import { Router } from 'express';
import models from '../models/index.js';

const router = Router();
const { offerings } = models;

router.get('/', async (_req, res, next) => {
  try { res.json({ data: await offerings.findAll({ attributes: ['id', 'offerimg', 'title', 'type', 'description', 'price', 'tags'] }), status: 200 }); } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const rows = (req.body.offerings || []).map(({ type, title, description, tags, offerimg, price }) => ({ type, title, description, tags, offerimg, price }));
    res.json({ status: 200, message: 'New Offering added.', data: await offerings.bulkCreate(rows) });
  } catch (error) { next(error); }
});

const updateOffering = async (req, res, next) => {
  try {
    const { type, title, offerimg, price, description } = req.body;
    const id = req.params.id || req.body.id;
    if (!id) return res.status(400).json({ status: 'error', message: 'Offering ID is required' });
    const item = await offerings.findByPk(id);
    if (!item) return res.status(404).json({ status: 'error', message: 'Offering not found' });
    await item.update({ type, title, offerimg, price, description });
    res.json({ status: 200, message: 'Offer updated', data: item });
  } catch (error) { next(error); }
};
router.put('/', updateOffering);
router.put('/:id', updateOffering);

router.get('/:id', async (req, res, next) => {
  try {
    const item = await offerings.findByPk(req.params.id);
    if (!item) return res.status(404).json({ status: 'error', message: 'Offering not found' });
    res.json({ status: 200, data: item });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await offerings.findByPk(req.params.id);
    if (!item) return res.status(404).json({ status: 'error', message: 'Offering not found' });
    await item.destroy();
    res.json({ status: 200, message: 'Offering deleted successfully' });
  } catch (error) { next(error); }
});

export default router;
