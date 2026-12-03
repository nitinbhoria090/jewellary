import express from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import BusinessSettings from '../models/BusinessSettings.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();
const schema = z.object({
  businessName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(160),
  logo: z.union([z.literal(''), z.string().url()]).optional(),
  phone: z.string().trim().min(7).max(30),
  whatsappNumber: z.string().trim().regex(/^\d{8,15}$/),
  email: z.string().email(),
  address: z.string().trim().min(5).max(300),
  businessHours: z.string().trim().min(2).max(200),
  socialLinks: z.object({ instagram: z.string().max(300).optional().default(''), facebook: z.string().max(300).optional().default(''), youtube: z.string().max(300).optional().default('') }).optional()
});

router.get('/', async (req, res, next) => {
  try {
    const fallback = {
      businessName: 'Royal Jewellers', tagline: 'Timeless Elegance, Crafted for Generations',
      phone: '+91 99999 99999', whatsappNumber: '919999999999', email: 'hello@royaljewellers.in',
      address: 'Hisar, Haryana, India', businessHours: 'Mon-Sat: 10:00 AM-8:00 PM', socialLinks: {}
    };
    if (mongoose.connection.readyState !== 1) return res.json(fallback);
    res.json(await BusinessSettings.findOne().lean() || fallback);
  } catch (err) { next(err); }
});

router.put('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    let settings = await BusinessSettings.findOne();
    settings = settings ? await BusinessSettings.findByIdAndUpdate(settings._id, data, { new: true, runValidators: true }) : await BusinessSettings.create(data);
    res.json(settings);
  } catch (err) { next(err); }
});

export default router;
