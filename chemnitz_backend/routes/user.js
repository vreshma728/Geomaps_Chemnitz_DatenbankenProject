const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Site = require('../models/Site');
const router = express.Router();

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

router.get('/favorites', auth, async (req, res) => {
  const user = await User.findById(req.userId).populate('favorites');
  res.json(user.favorites);
});

router.post('/favorites/:id', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user.favorites.includes(req.params.id)) {
    user.favorites.push(req.params.id);
    await user.save();
  }
  res.json({ message: 'Added to favorites' });
});

router.delete('/favorites/:id', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  user.favorites = user.favorites.filter(fav => fav.toString() !== req.params.id);
  await user.save();
  res.json({ message: 'Removed from favorites' });
});

module.exports = router;