const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { notFound, errorHandler } = require('./middleware/error');
const { apiLimiter } = require('./middleware/rateLimiters');

const app = express();

// Number of reverse proxies in front of the app (Render, nginx). Needed so rate limiting sees the real client IP.
app.set('trust proxy', Number(process.env.TRUST_PROXY || 0));

app.use(helmet()); // safe security headers

// Allowed browser origins (comma separated). Cookies need an exact origin, not "*".
const origins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: (origin, cb) => cb(null, !origin || origins.includes(origin)), credentials: true }));

app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ ok: true, app: 'MatchBack' })); // used by Render health checks
app.use('/api', apiLimiter);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/claims', require('./routes/claims'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
