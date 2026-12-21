import { Router } from 'express';
import models from '../models/index.js';

const router = Router();
const { Faqs } = models;

router.get('/', async (_req, res, next) => {
  try { res.json({ data: await Faqs.findAll(), status: 200 }); } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const rows = (req.body.faqs || []).map(({ type, title, description }) => ({ type, question: title, answer: description }));
    res.json({ status: 200, data: await Faqs.bulkCreate(rows) });
  } catch (error) { next(error); }
});

router.put('/', async (req, res, next) => {
  try {
    const { id, type, question, answer } = req.body;
    if (!id) return res.status(400).json({ status: 'error', message: 'FAQ ID is required' });
    const faq = await Faqs.findByPk(id);
    if (!faq) return res.status(404).json({ status: 'error', message: 'FAQ not found' });
    await faq.update({ type, question, answer });
    res.json({ status: 200, data: faq });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const faq = await Faqs.findByPk(req.params.id);
    if (!faq) return res.status(404).json({ status: 'error', message: 'FAQ not found' });
    res.json({ status: 200, data: faq });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const faq = await Faqs.findByPk(req.params.id);
    if (!faq) return res.status(404).json({ status: 'error', message: 'FAQ not found' });
    await faq.destroy();
    res.json({ status: 200, message: 'FAQ deleted successfully' });
  } catch (error) { next(error); }
});

export default router;
