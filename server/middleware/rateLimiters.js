const rateLimit = require('express-rate-limit');

const tooMany = (text) => ({ message: text });

// Applies to every /api request (generous, because the pages refresh their data every 20 seconds)
exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many requests. Please slow down and try again in a few minutes.'),
});

// Strict limit on login and registration to slow down password guessing.
// Successful logins do not count, so normal users are never blocked.
exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: tooMany('Too many login attempts. Please try again in 15 minutes.'),
});
