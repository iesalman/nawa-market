const mongoose = require('mongoose');
const line = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
}, { _id: false });
const note = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });
module.exports = mongoose.model('Order', new mongoose.Schema({
  customer: {
    name: { type: String, required: [true, 'Customer name is required'], trim: true },
    phone: { type: String, required: [true, 'Customer phone is required'], trim: true },
    email: { type: String, trim: true },
    address: { type: String, trim: true },
  },
  items: { type: [line], validate: v => v.length > 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ['cash', 'stripe'], default: 'cash' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  status: { type: String, enum: ['opened', 'closed'], default: 'opened' },
  notes: { type: String, trim: true },
  noteHistory: { type: [note], default: [] },
  stripeDetails: {
    sessionId: { type: String, default: '' },
    paymentIntentId: { type: String, default: '' },
    customerEmail: { type: String, default: '' },
  },
}, { timestamps: true }));
