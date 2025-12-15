const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  name: String,
  surname: String,
  email: { type: String, unique: true, sparse: true },
  address: String,
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Site' }]
});

module.exports = mongoose.model('User', userSchema);
