const mongoose = require("mongoose");

const siteSchema = new mongoose.Schema({
  name: String,
  category: String,
  website: String,
  location: {
    lat: Number,
    lng: Number
  },
  raw_properties: Object
}, { collection: "Culturalsites" }); // only if you want to match an existing collection name

// 🧠 Add text index before creating the model
siteSchema.index({ name: "text", category: "text" });

// ✅ Export the model just once at the end
module.exports = mongoose.model("Site", siteSchema);
