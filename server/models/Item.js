const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'Bags & Wallets', 'ID & Cards', 'Keys', 'Books & Stationery', 'Clothing', 'Accessories', 'Other'];

const itemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 3, maxlength: 80 },
    description: { type: String, required: [true, 'Description is required'], trim: true, minlength: 10, maxlength: 600 },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    location: { type: String, required: [true, 'Location is required'], trim: true, maxlength: 80 },
    date: { type: Date, required: [true, 'Date is required'] },
    status: { type: String, enum: ['open', 'returned'], default: 'open' },
    // Ownership check: only for found items. The answer is never sent to clients.
    verificationQuestion: { type: String, trim: true, maxlength: 150 },
    verificationAnswer: { type: String, trim: true, maxlength: 100, select: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// A found item must carry a verification question + answer
itemSchema.pre('validate', function (next) {
  if (this.isNew && this.type === 'found' && (!this.verificationQuestion || !this.verificationAnswer)) {
    this.invalidate('verificationQuestion', 'Found items need a verification question and its answer');
  }
  if (this.type === 'lost') { this.verificationQuestion = undefined; this.verificationAnswer = undefined; }
  next();
});

itemSchema.index({ type: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Item', itemSchema);
module.exports.CATEGORIES = CATEGORIES;
