const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true }
});

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
  averageRating: { type: Number, default: 0 },
  isKosher: { type: Boolean, default: false },
  reviews: { type: Number, default: 0 },
  ownerId: { type: String, required: false },
  products: [productSchema] 
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
