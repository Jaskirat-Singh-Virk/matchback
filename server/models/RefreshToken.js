const mongoose = require('mongoose');

// One document per active login session. Only a SHA-256 hash of the token is stored,
// so a leaked database does not leak usable tokens.
const refreshTokenSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, maxlength: 200 },
  },
  { timestamps: true }
);

// TTL index: MongoDB deletes the document automatically when expiresAt passes
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
