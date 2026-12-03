import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, default: '', trim: true },
  SKU: { type: String, required: true, unique: true, trim: true },
  price: { type: Number, min: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  images: [{ type: String, trim: true }],
  metalType: { type: String, trim: true },
  purity: { type: String, trim: true },
  weight: { type: String, trim: true },
  isAvailable: { type: Boolean, default: true, index: true },
  isFeatured: { type: Boolean, default: false, index: true }
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', SKU: 'text' });

export default mongoose.model('Product', productSchema);
