import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import Admin from './models/Admin.js';
import Category from './models/Category.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import categoryRoutes from './routes/category.routes.js';
import enquiryRoutes from './routes/enquiry.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import aiRoutes from './routes/ai.routes.js';
import { connectDatabase } from './config/db.js';
import { errorHandler, notFound } from './middleware/error.js';

const app = express();

async function ensureAdmin() {
  try {
    const existing = await Admin.findOne();
    if (!existing) {
      await Admin.create({
        name: process.env.SEED_ADMIN_NAME || 'Royal Jewellers Admin',
        email: (process.env.SEED_ADMIN_EMAIL || 'admin@royaljewellers.test').toLowerCase(),
        passwordHash: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!', 12),
        role: 'superadmin'
      });
      console.log('Default admin created:', process.env.SEED_ADMIN_EMAIL || 'admin@royaljewellers.test');
    }
  } catch (err) {
    console.error('Auto-admin creation failed:', err.message);
  }
}

async function ensureCategories() {
  try {
    const count = await Category.countDocuments();
    if (count === 0) {
      const defaultCategories = [
        'Gold Jewellery', 'Diamond Jewellery', 'Silver Jewellery', 'Bridal Jewellery',
        'Rings', 'Earrings', 'Necklaces', 'Bangles', 'Pendants'
      ];
      await Category.insertMany(defaultCategories.map(name => ({
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        description: `Explore our ${name.toLowerCase()} collection.`
      })));
      console.log(`Default categories created: ${defaultCategories.length}`);
    }
  } catch (err) {
    console.error('Auto-category creation failed:', err.message);
  }
}
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false
}));
app.use(cors({
  origin(origin, callback) {
    const allowed = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(value => value.trim());
    if (!origin || allowed.includes(origin)) return callback(null, true);
    callback(new Error('Origin is not allowed'));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/ai', aiRoutes);
app.use(notFound);
app.use(errorHandler);

export { app };

if (process.argv[1]?.endsWith('server.js')) {
  connectDatabase().then(async () => {
    await ensureAdmin();
    await ensureCategories();
    app.listen(process.env.PORT || 5000, () => {
      console.log(`Royal Jewellers API running on port ${process.env.PORT || 5000}`);
    });
  }).catch(err => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
}
