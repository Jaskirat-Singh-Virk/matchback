const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answer: { type: String, required: [true, 'Answer is required'], trim: true, maxlength: 100 },
    message: { type: String, trim: true, maxlength: 300 },
    answerMatched: { type: Boolean, default: false }, // computed on the server
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

claimSchema.index({ item: 1, claimant: 1 }, { unique: true }); // one claim per person per item

module.exports = mongoose.model('Claim', claimSchema);
