import express from 'express';
import { z } from 'zod';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { slugify } from '../utils/slug.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ? cb(null, true) : cb(new Error('Only JPEG, PNG and WebP images are allowed'))
});
const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(5000).optional().default(''),
  SKU: z.string().trim().min(1).max(80),
  price: z.coerce.number().nonnegative().optional().nullable(),
  category: z.string().min(1),
  images: z.array(z.string().url()).optional().default([]),
  metalType: z.string().trim().max(80).optional().default(''),
  purity: z.string().trim().max(80).optional().default(''),
  weight: z.string().trim().max(80).optional().default(''),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false)
});

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 12));
    const query = {};
    if (req.query.category) {
      const categoryFilter = await Category.findOne({
        $or: [{ _id: req.query.category.length === 24 ? req.query.category : null }, { name: req.query.category }]
      }).select('_id');
      if (categoryFilter) query.category = categoryFilter._id;
      else query.category = null;
    }
    if (req.query.available === 'true') query.isAvailable = true;
    if (req.query.search) query.$text = { $search: String(req.query.search).slice(0, 100) };
    const sort = req.query.sort === 'price-desc' ? { price: -1 } : req.query.sort === 'price-asc' ? { price: 1 } : { createdAt: -1 };
    const [items, total] = await Promise.all([
      Product.find(query).populate('category', 'name slug').sort(sort).skip((page - 1) * limit).limit(limit).lean(),
      Product.countDocuments(query)
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) { next(err); }
});

router.post('/upload', requireAuth, requireAdmin, upload.array('images', 5), async (req, res, next) => {
  try {
    if (!req.files?.length) return res.status(400).json({ message: 'At least one image is required' });
    if (!process.env.CLOUDINARY_CLOUD_NAME) return res.status(503).json({ message: 'Cloudinary is not configured' });
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    const uploaded = await Promise.all(req.files.map(file => new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream({ folder: 'royal-jewellers', resource_type: 'image', transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }] },
        (err, result) => err ? reject(err) : resolve(result.secure_url)).end(file.buffer);
    })));
    res.status(201).json({ urls: uploaded });
  } catch (err) { next(err); }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = productSchema.parse(req.body);
    const product = await Product.create({ ...data, price: data.price ?? undefined, slug: slugify(data.name) });
    res.status(201).json(product);
  } catch (err) { next(err); }
});

router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = productSchema.parse(req.body);
    const product = await Product.findByIdAndUpdate(req.params.id, { ...data, price: data.price ?? undefined, slug: slugify(data.name) }, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) { next(err); }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) { next(err); }
});

export default router;
