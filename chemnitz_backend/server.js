// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Database connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(' MongoDB connected'))
  .catch((err) => console.error('MongoDB error:', err));

// Register routes
app.use('/api/sites', require('./routes/sites'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/user', require('./routes/user'));
app.use('/api/favorites', require('./routes/favorites'));

// Base route
app.get('/', (req, res) => {
  res.send('Backend is running');
});

// Start server
app.listen(process.env.PORT || 5000, () => {
  console.log(` Server running at http://localhost:${process.env.PORT || 5000}`);
});
