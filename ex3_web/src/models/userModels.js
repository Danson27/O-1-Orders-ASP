const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  profilePic: { type: String, required: true },
  role: { type: String, enum: ['customer', 'restaurant'], default: 'customer' }
});

const User = mongoose.model('User', userSchema);

module.exports = User;