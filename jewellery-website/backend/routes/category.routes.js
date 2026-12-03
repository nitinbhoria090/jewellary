import express from 'express';
import { z } from 'zod';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { slugify } from '../utils/slug.js';

const router = express.Router();
const schema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(1000).optional().default(''),
  image: z.union([z.literal(''), z.string().url()]).optional().default('')
});

router.get('/', async (req, res, next) => {
  try { res.json(await Category.find().sort({ name: 1 }).lean()); } catch (err) { next(err); }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try { res.status(201).json(await Category.create({ ...schema.parse(req.body), slug: slugify(req.body.name) })); } catch (err) { next(err); }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    const category = await Category.findByIdAndUpdate(req.params.id, { ...data, slug: slugify(data.name) }, { new: true, runValidators: true });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json(category);
  } catch (err) { next(err); }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (await Product.exists({ category: req.params.id })) return res.status(409).json({ message: 'Cannot delete a category with products' });
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) { next(err); }
});

export default router;
