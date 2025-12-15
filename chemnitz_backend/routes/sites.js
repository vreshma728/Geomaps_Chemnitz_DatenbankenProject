const express = require('express');
const Site = require('../models/Site');
const router = express.Router();

// ✅ GET /api/sites — with optional filters
router.get('/', async (req, res) => {
  const { category, search } = req.query;
  let query = {};

  // Only apply category filter if a specific category is provided (not 'all')
  if (category && category !== 'all') {
    query.category = category;
  }

  if (search) {
    const regex = new RegExp(search.split(' ').join('|'), 'i');
    query.$or = [{ name: regex }, { category: regex }];
  }

  try {
    const sites = await Site.find(query).limit(500);
    res.json(sites);
  } catch (error) {
    console.error('Error fetching sites:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ✅ GET /api/sites/:id — get single site by ID
router.get('/:id', async (req, res) => {
  try {
    const site = await Site.findById(req.params.id);
    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }
    res.json(site);
  } catch (error) {
    console.error('Error fetching site by ID:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;