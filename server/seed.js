const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
// Optional: fills the database with demo users and items (run: npm run seed)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');
const RefreshToken = require('./models/RefreshToken');

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Item.deleteMany({}), Claim.deleteMany({}), RefreshToken.deleteMany({})]);

  const asha = await User.create({ name: 'Asha Verma', email: 'asha@demo.com', password: 'demo1234' });
  const ravi = await User.create({ name: 'Ravi Singh', email: 'ravi@demo.com', password: 'demo1234' });

  await Item.create([
    { type: 'lost', title: 'Black Dell laptop bag', description: 'Black laptop bag with a red keychain and a Dell charger inside', category: 'Bags & Wallets', location: 'Library reading hall', date: daysAgo(3), createdBy: asha._id },
    { type: 'lost', title: 'Blue water bottle', description: 'Blue steel bottle with a dent near the bottom', category: 'Other', location: 'Canteen', date: daysAgo(5), createdBy: asha._id },
    { type: 'found', title: 'Black laptop bag with charger', description: 'Found a black bag with a Dell charger and red keychain near the desk', category: 'Bags & Wallets', location: 'Library second floor', date: daysAgo(2), verificationQuestion: 'What colour is the keychain?', verificationAnswer: 'red', createdBy: ravi._id },
    { type: 'found', title: 'Student ID card', description: 'ID card of a computer science student in a blue cover', category: 'ID & Cards', location: 'Main gate', date: daysAgo(1), verificationQuestion: 'Which department is on the card?', verificationAnswer: 'computer science', createdBy: ravi._id },
  ]);
  console.log('Seeded. Demo logins: asha@demo.com / ravi@demo.com, password demo1234');
  process.exit(0);
})();
