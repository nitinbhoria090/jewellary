import express from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import Enquiry from '../models/Enquiry.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true });
const schema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[+\d][\d\s()-]{7,29}$/),
  email: z.union([z.literal(''), z.string().email().max(160)]).optional(),
  product: z.string().optional().nullable(),
  message: z.string().trim().min(5).max(2000)
});

router.post('/', limiter, async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const enquiry = await Enquiry.create({ ...data, email: data.email || undefined });
    res.status(201).json({ message: 'Thank you. We will contact you shortly.', id: enquiry._id });
  } catch (err) { next(err); }
});

router.get('/', requireAuth, requireAdmin, async (req, res, next) => {
  try { res.json(await Enquiry.find().populate('product', 'name SKU slug').sort({ createdAt: -1 }).lean()); } catch (err) { next(err); }
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const statusSchema = z.object({ status: z.enum(['new', 'contacted', 'closed']) });
    const { status } = statusSchema.parse(req.body);
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
    res.json(enquiry);
  } catch (err) { next(err); }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
    res.json({ message: 'Enquiry deleted' });
  } catch (err) { next(err); }
});

export default router;
