import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import Admin from '../models/Admin.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true });
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(128) });

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const admin = await Admin.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!admin || !(await bcrypt.compare(data.password, admin.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 8 * 60 * 60 * 1000
    });
    res.json({ admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role }, token });
  } catch (err) { next(err.status ? err : err); }
});

router.post('/logout', requireAuth, (req, res) => {
  res.clearCookie('token', { httpOnly: true, sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', secure: process.env.NODE_ENV === 'production' });
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('name email role');
    if (!admin) return res.status(401).json({ message: 'Session no longer valid' });
    res.json({ admin });
  } catch (err) { next(err); }
});

export default router;
