import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  businessName: { type: String, default: 'Royal Jewellers', trim: true },
  tagline: { type: String, default: 'Timeless Elegance, Crafted for Generations', trim: true },
  logo: { type: String, default: '' },
  phone: { type: String, default: '+91 99999 99999' },
  whatsappNumber: { type: String, default: '919999999999' },
  email: { type: String, default: 'hello@royaljewellers.in' },
  address: { type: String, default: 'Hisar, Haryana, India' },
  businessHours: { type: String, default: 'Mon-Sat: 10:00 AM-8:00 PM' },
  socialLinks: {
    instagram: { type: String, default: '' },
    facebook: { type: String, default: '' },
    youtube: { type: String, default: '' }
  }
}, { timestamps: true });

export default mongoose.model('BusinessSettings', settingsSchema);
