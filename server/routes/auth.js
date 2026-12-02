const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiters');
const { COOKIE_NAME, hashToken, signAccessToken, issueRefreshToken, clearRefreshCookie } = require('../utils/tokens');

const router = express.Router();
const payload = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const fail = (res, code, msg) => { res.status(code); throw new Error(msg); };

// Creates a new session: short access token in the body, refresh token in an HttpOnly cookie
async function startSession(user, req, res, status = 200) {
  await issueRefreshToken(user, req, res);
  res.status(status).json({ accessToken: signAccessToken(user._id), user: payload(user) });
}

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) fail(res, 400, 'Name, email and password are required');
    if (password.length < 6) fail(res, 400, 'Password must be at least 6 characters');
    const user = await User.create({ name, email, password, role: 'student' }); // password hashed by bcrypt in the model
    await startSession(user, req, res, 201);
  } catch (err) { next(err); }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) fail(res, 400, 'Email and password are required');
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) fail(res, 401, 'Incorrect email or password');
    await startSession(user, req, res);
  } catch (err) { next(err); }
});

// POST /api/auth/refresh  - swaps a valid refresh cookie for a new access token (and a new refresh cookie)
router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) fail(res, 401, 'Please log in');

    try { jwt.verify(token, process.env.JWT_REFRESH_SECRET); }
    catch { clearRefreshCookie(res); fail(res, 401, 'Session expired. Please log in again'); }

    // Rotation: the old token is deleted as it is used, so it can never be used twice
    const stored = await RefreshToken.findOneAndDelete({ tokenHash: hashToken(token) });
    if (!stored) { clearRefreshCookie(res); fail(res, 401, 'Session expired. Please log in again'); }

    const user = await User.findById(stored.user);
    if (!user) { clearRefreshCookie(res); fail(res, 401, 'User no longer exists'); }

    await startSession(user, req, res);
  } catch (err) { next(err); }
});

// POST /api/auth/logout  - ends this session on the server and clears the cookie
router.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (token) await RefreshToken.deleteOne({ tokenHash: hashToken(token) });
    clearRefreshCookie(res);
    res.json({ message: 'Logged out' });
  } catch (err) { next(err); }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json({ user: payload(req.user) }));

module.exports = router;
