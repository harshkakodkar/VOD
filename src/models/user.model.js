const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  isSubscriber: { type: Boolean, default: false, index: true },
  subscription: {
    planId: String,
    startDate: Date,
    expiryDate: Date,
    status: { type: String, enum: ['active','cancelled','expired','pending'], default: 'pending' }
  },
  referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
  referrals: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  referralEarnings: { type: Number, default: 0 }, // cents
  pendingPayout: { type: Number, default: 0 }, // cents
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
