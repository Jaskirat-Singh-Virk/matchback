const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();
const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const payload = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) { res.status(400); throw new Error('Name, email and password are required'); }
    if (password.length < 6) { res.status(400); throw new Error('Password must be at least 6 characters'); }
    const role = 'student';
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ token: sign(user._id), user: payload(user) });
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) { res.status(400); throw new Error('Email and password are required'); }
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error('Incorrect email or password'); }
    res.json({ token: sign(user._id), user: payload(user) });
  } catch (err) { next(err); }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json({ user: payload(req.user) }));

module.exports = router;
