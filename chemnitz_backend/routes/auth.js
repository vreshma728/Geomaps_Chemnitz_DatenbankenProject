const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Helper: Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// 🚀 REGISTER Route
router.post('/register', async (req, res) => {
  const { username, password, name, surname, email, address } = req.body;

  // Basic required fields check
  if (!username || !password || !email) {
    return res.status(400).json({ error: 'Username, password, and email are required' });
  }

  // Email format validation
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({
      username,
      password: hashed,
      name,
      surname,
      email,
      address
    });

    await user.save();
    res.status(201).json({ message: 'User registered successfully' }); // 201 = Created
  } catch (err) {
    console.error('Registration error:', err);

    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(409).json({ error: `${field} already exists` }); // Conflict
    }

    res.status(500).json({ error: 'Registration failed' });
  }
});

// 🔐 LOGIN Route
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });

    const valid = user && await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' }); // Unauthorized
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
    res.status(200).json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed' });
  }
});

module.exports = router;
