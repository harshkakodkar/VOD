const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const payments = require('../utils/payments');

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';
const SALT_ROUNDS = 10;

exports.register = async (req, res) => {
  try {
    const { name, email, password, referralId } = req.body;
    if(!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });

    const existing = await User.findOne({ email });
    if(existing) return res.status(409).json({ message: 'Email already used' });

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({ name, email, passwordHash });

   
    if(referralId) {
      const referrer = await User.findById(referralId);
      if(referrer) {
        user.referredBy = referrer._id;
        
        referrer.referrals.push(user._id);
        await referrer.save();
      }
    }

    await user.save();

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user: { id: user._id, email: user.email, name: user.name }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: 'Missing fields' });

    const user = await User.findOne({ email });
    if(!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, email: user.email, name: user.name, isSubscriber: user.isSubscriber } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUser = async (req, res) => {
  try {
    const u = await User.findById(req.params.id).select('-passwordHash');
    if(!u) return res.status(404).json({ message: 'User not found' });
    res.json(u);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const allowed = ['name'];
    const updates = {};
    allowed.forEach(k => { if(req.body[k] !== undefined) updates[k] = req.body[k]; });

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash');
    if(!user) return res.status(404).json({ message: 'Not found' });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// subscribe
exports.subscribe = async (req, res) => {
  try {
    const userId = req.params.id;
    if(req.user._id.toString() !== userId) return res.status(403).json({ message: 'Forbidden' });

    // payment
    const amountCents = 999; 
    const charge = await payments.charge({ userId, amountCents });
    if(!charge.success) return res.status(402).json({ message: 'Payment failed' });

    const user = await User.findById(userId);
    user.isSubscriber = true;
    user.subscription = {
      planId: 'basic_monthly',
      startDate: new Date(),
      expiryDate: new Date(Date.now() + 30*24*60*60*1000),
      status: 'active'
    };
    await user.save();

    // credit referrer 
    if(user.referredBy) {
      const ref = await User.findById(user.referredBy);
      if(ref) {
        const rewardCents = 100;
        ref.pendingPayout += rewardCents;
        ref.referralEarnings += rewardCents;
        await ref.save();
      }
    }

    res.json({ message: 'Subscribed', subscription: user.subscription });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.requestPayout = async (req, res) => {
  try {
    const user = req.user;
    const amount = user.pendingPayout;
    if(!amount || amount <= 0) return res.status(400).json({ message: 'No pending payout' });

    const payout = await payments.payout({ userId: user._id, amountCents: amount });
    if(!payout.success) return res.status(500).json({ message: 'Payout failed' });

    user.pendingPayout = 0;
    await user.save();

    res.json({ message: 'Payout initiated', paidAmount: amount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
