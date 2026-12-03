import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Admin from './models/Admin.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import BusinessSettings from './models/BusinessSettings.js';
import { connectDatabase } from './config/db.js';
import { slugify } from './utils/slug.js';

const categoryNames = ['Gold Jewellery', 'Diamond Jewellery', 'Silver Jewellery', 'Bridal Jewellery', 'Rings', 'Earrings', 'Necklaces', 'Bangles', 'Pendants'];
const image = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`;

async function seed() {
  await connectDatabase();
  await Promise.all([Admin.deleteMany({}), Category.deleteMany({}), Product.deleteMany({}), BusinessSettings.deleteMany({})]);

  const categories = await Category.insertMany(categoryNames.map((name, index) => ({
    name, slug: slugify(name), description: `Explore our curated demonstration collection of ${name.toLowerCase()}.`,
    image: image(['photo-1515562141207-7a88fb7ce338', 'photo-1605100804763-247f67b3557e', 'photo-1617038220319-276d3cfab638'][index % 3])
  })));
  const categoryMap = Object.fromEntries(categories.map(category => [category.name, category._id]));

  const products = [
    ['Rani Kundan Gold Ring', 'Gold Jewellery', '18K gold-tone ring featuring intricate kundan-inspired detailing.', 'Gold', '18K (demo)', '8 g', 68000, true],
    ['Heritage Polki Diamond Ring', 'Diamond Jewellery', 'Statement ring with an elegant, heritage-inspired setting.', 'Gold', '22K setting (demo)', '10 g', 145000, true],
    ['Meera Solitaire Ring', 'Rings', 'Refined solitaire-style ring designed for everyday elegance.', 'Gold', '18K (demo)', '6 g', 92000, true],
    ['Chandbali Diamond Earrings', 'Diamond Jewellery', 'Graceful chandbali-inspired earrings with a fine sparkle.', 'Gold', '18K (demo)', '12 g', 118000, true],
    ['Temple Gold Jhumkas', 'Gold Jewellery', 'Traditional jhumkas with detailed temple-inspired motifs.', 'Gold', '22K (demo)', '18 g', 76000, true],
    ['Silver Noor Earrings', 'Silver Jewellery', 'Contemporary oxidised silver earrings for versatile styling.', 'Silver', '925 (demo)', '14 g', 3800, true],
    ['Royal Bridal Rani Haar', 'Bridal Jewellery', 'Long layered bridal necklace inspired by classic royal jewellery.', 'Gold', '22K (demo)', '85 g', 425000, true],
    ['Ziya Pearl Bridal Necklace', 'Necklaces', 'Elegant bridal necklace combining pearls and fine craftsmanship.', 'Gold', '18K (demo)', '32 g', 186000, true],
    ['Saanjh Gold Bangles', 'Bangles', 'A refined pair of gold-tone bangles with subtle engraved patterns.', 'Gold', '22K (demo)', '36 g', 165000, true],
    ['Floral Diamond Bangle', 'Diamond Jewellery', 'Bangle design with floral accents and modern proportions.', 'Gold', '18K (demo)', '22 g', 210000, true],
    ['Silver Peacock Pendant', 'Pendants', 'Artfully detailed silver pendant with a peacock motif.', 'Silver', '925 (demo)', '11 g', 4500, false],
    ['Mangalsutra Pearl Pendant', 'Pendants', 'Minimal pendant design suitable for contemporary wear.', 'Gold', '18K (demo)', '9 g', 42000, true],
    ['Antique Gold Drop Earrings', 'Earrings', 'Antique-finish drop earrings inspired by timeless Indian forms.', 'Gold', '22K (demo)', '16 g', 89000, true],
    ['Diamond Floral Necklace', 'Necklaces', 'Light-catching floral necklace for special occasions.', 'Gold', '18K (demo)', '24 g', 275000, true],
    ['Silver Heirloom Bangles', 'Silver Jewellery', 'Textured silver bangles inspired by heirloom ornament forms.', 'Silver', '925 (demo)', '40 g', 7200, true]
  ];

  await Product.insertMany(products.map((p, index) => ({
    name: p[0], slug: `${slugify(p[0])}-${index + 1}`, description: p[2], SKU: `RJ-DEMO-${String(index + 1).padStart(3, '0')}`,
    category: categoryMap[p[1]], metalType: p[3], purity: p[4], weight: p[5], price: p[6], isFeatured: p[7],
    isAvailable: true, images: [
      image(['photo-1605100804763-247f67b3557e', 'photo-1515562141207-7a88fb7ce338', 'photo-1617038220319-276d3cfab638'][index % 3])
    ]
  })));

  await Admin.create({
    name: process.env.SEED_ADMIN_NAME || 'Royal Jewellers Admin',
    email: (process.env.SEED_ADMIN_EMAIL || 'admin@royaljewellers.test').toLowerCase(),
    passwordHash: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!', 12),
    role: 'superadmin'
  });
  await BusinessSettings.create({
    businessName: 'Royal Jewellers',
    tagline: 'Timeless Elegance, Crafted for Generations',
    phone: '+91 99999 99999',
    whatsappNumber: '919999999999',
    email: 'hello@royaljewellers.in',
    address: 'Main Market, Hisar, Haryana, India',
    businessHours: 'Monday-Saturday: 10:00 AM-8:00 PM',
    socialLinks: { instagram: 'https://instagram.com', facebook: 'https://facebook.com', youtube: 'https://youtube.com' }
  });
  console.log(`Seed complete: ${products.length} demonstration products.`);
  await mongoose.disconnect();
}

seed().catch(async err => { console.error(err); await mongoose.disconnect(); process.exit(1); });
