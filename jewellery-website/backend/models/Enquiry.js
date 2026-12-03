import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema({
  customerName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  email: { type: String, trim: true, lowercase: true, maxlength: 160 },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new', index: true }
}, { timestamps: true });

export default mongoose.model('Enquiry', enquirySchema);
