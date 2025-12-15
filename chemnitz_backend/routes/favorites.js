const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Site = require('../models/Site');
const router = express.Router();

// Auth middleware — since it's not in /middleware/
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.sendStatus(401);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    res.sendStatus(403);
  }
}

// GET /api/favorites
router.get('/', auth, async (req, res) => {
  const user = await User.findById(req.userId).populate('favorites');
  res.json(user.favorites);
});

// POST /api/favorites/:id
router.post('/:id', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user.favorites.includes(req.params.id)) {
    user.favorites.push(req.params.id);
    await user.save();
  }
  res.json({ message: 'Added to favorites' });
});

// DELETE /api/favorites/:id
router.delete('/:id', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  user.favorites = user.favorites.filter(fav => fav.toString() !== req.params.id);
  await user.save();
  res.json({ message: 'Removed from favorites' });
});

module.exports = router;