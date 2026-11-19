const express = require('express');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');
const { rankMatches, answersMatch } = require('../utils/matcher');

const router = express.Router();
router.use(protect);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fail = (res, code, msg) => { res.status(code); throw new Error(msg); };

// GET /api/items?type=&category=&search=&mine=&showReturned=
router.get('/', async (req, res, next) => {
  try {
    const { type, category, search, mine, showReturned } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (mine === 'true') filter.createdBy = req.user._id;
    if (showReturned !== 'true' && mine !== 'true') filter.status = 'open';
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
    }
    const items = await Item.find(filter).sort({ createdAt: -1 }).limit(100).populate('createdBy', 'name');
    res.json(items);
  } catch (err) { next(err); }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const { type, title, description, category, location, date, verificationQuestion, verificationAnswer } = req.body;
    if (date && new Date(date) > new Date()) fail(res, 400, 'Date cannot be in the future');
    const item = await Item.create({
      type, title, description, category, location, date,
      verificationQuestion, verificationAnswer, createdBy: req.user._id,
    });
    res.status(201).json(item);
  } catch (err) { next(err); }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('createdBy', 'name');
    if (!item) fail(res, 404, 'Item not found');
    res.json(item);
  } catch (err) { next(err); }
});

// GET /api/items/:id/matches  (owner only) - ranked suggestions of the opposite type
router.get('/:id/matches', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) fail(res, 404, 'Item not found');
    if (!item.createdBy.equals(req.user._id)) fail(res, 403, 'Only the poster can see match suggestions');
    const candidates = await Item.find({
      type: item.type === 'lost' ? 'found' : 'lost',
      status: 'open',
      createdBy: { $ne: req.user._id },
    }).populate('createdBy', 'name').limit(300);
    const matches = rankMatches(item, candidates).map((m) => ({ score: m.score, reasons: m.reasons, item: m.item }));
    res.json(matches);
  } catch (err) { next(err); }
});

// DELETE /api/items/:id  (owner only)
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) fail(res, 404, 'Item not found');
    if (!item.createdBy.equals(req.user._id)) fail(res, 403, 'You can only delete your own posts');
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (err) { next(err); }
});

// POST /api/items/:id/claims  - someone claims a found item by answering the hidden question
router.post('/:id/claims', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).select('+verificationAnswer');
    if (!item) fail(res, 404, 'Item not found');
    if (item.type !== 'found') fail(res, 400, 'Only found items can be claimed');
    if (item.status !== 'open') fail(res, 400, 'This item has already been returned');
    if (item.createdBy.equals(req.user._id)) fail(res, 400, 'You cannot claim your own post');
    const answer = (req.body.answer || '').trim();
    if (!answer) fail(res, 400, 'Answer the verification question to claim this item');

    const claim = await Claim.create({
      item: item._id, claimant: req.user._id, answer,
      message: req.body.message, answerMatched: answersMatch(answer, item.verificationAnswer),
    });
    res.status(201).json({ _id: claim._id, status: claim.status });
  } catch (err) { next(err); }
});

// GET /api/items/:id/claims  (item owner only)
router.get('/:id/claims', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) fail(res, 404, 'Item not found');
    if (!item.createdBy.equals(req.user._id)) fail(res, 403, 'Only the finder can see claims');
    const claims = await Claim.find({ item: item._id }).sort({ createdAt: -1 }).populate('claimant', 'name email');
    res.json(claims);
  } catch (err) { next(err); }
});

module.exports = router;
