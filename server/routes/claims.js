const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/claims/mine
router.get('/mine', async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id }).sort({ createdAt: -1 })
      .populate({ path: 'item', select: 'title location status createdBy', populate: { path: 'createdBy', select: 'name email' } });
    // Contact details are shared only once a claim is approved
    const safe = claims.map((c) => {
      const o = c.toObject();
      if (c.status !== 'approved' && o.item?.createdBy) o.item.createdBy = { name: o.item.createdBy.name };
      return o;
    });
    res.json(safe);
  } catch (err) { next(err); }
});

// PATCH /api/claims/:id  { status: 'approved' | 'rejected' }  (finder only)
router.patch('/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) { res.status(400); throw new Error('Invalid status'); }
    const claim = await Claim.findById(req.params.id);
    if (!claim) { res.status(404); throw new Error('Claim not found'); }
    const item = await Item.findById(claim.item);
    if (!item || !item.createdBy.equals(req.user._id)) { res.status(403); throw new Error('Only the finder can decide on claims'); }
    if (item.status === 'returned') { res.status(400); throw new Error('This item is already returned'); }

    claim.status = status;
    await claim.save();
    if (status === 'approved') {
      item.status = 'returned';
      await item.save();
      await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
    }
    res.json(claim);
  } catch (err) { next(err); }
});

module.exports = router;
