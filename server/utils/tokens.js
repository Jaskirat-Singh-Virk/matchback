const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');

const COOKIE_NAME = 'refreshToken';
const refreshDays = () => Number(process.env.REFRESH_TOKEN_DAYS) || 7;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Short-lived access token (sent in the Authorization header)
const signAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m' });

// Cookie settings come from environment variables so the same code works locally,
// behind a proxy (Docker/nginx, Vercel) and in production.
const cookieOptions = () => ({
  httpOnly: true, // JavaScript in the page can never read this cookie
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: process.env.COOKIE_SAMESITE || 'lax',
  path: '/api/auth', // the browser sends it only to the auth endpoints
});

// Long-lived refresh token: stored hashed in MongoDB and sent as an HttpOnly cookie
async function issueRefreshToken(user, req, res) {
  const token = jwt.sign({ id: user._id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: `${refreshDays()}d`,
  });
  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + refreshDays() * 86400000),
    userAgent: (req.headers['user-agent'] || '').slice(0, 200),
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: refreshDays() * 86400000 });
}

const clearRefreshCookie = (res) => res.clearCookie(COOKIE_NAME, cookieOptions());

module.exports = { COOKIE_NAME, hashToken, signAccessToken, issueRefreshToken, clearRefreshCookie };
