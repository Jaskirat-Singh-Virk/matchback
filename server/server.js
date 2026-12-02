const dns = require('dns');
// Some networks block the DNS lookup that mongodb+srv:// needs. Public DNS fixes that.
dns.setServers((process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1').split(','));
require('dotenv').config();

// Stop early with a clear message if a required setting is missing
const required = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}. Add them to server/.env`);
  process.exit(1);
}

const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`MatchBack API running on port ${PORT}`)));
