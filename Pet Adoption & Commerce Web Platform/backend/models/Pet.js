const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true }, // dog, cat, rabbit, bird
  breed: { type: String, required: true },
  age: { type: Number, required: true }, // in years
  gender: { type: String, enum: ['male', 'female'], required: true },
  size: { type: String, enum: ['small', 'medium', 'large'], required: true },
  description: { type: String, required: true },
  images: { type: [String], required: true },
  status: { 
    type: String, 
    enum: ['available', 'adopted', 'pending'], 
    default: 'available' 
  },
  shelter: String, // Keep for backward compatibility
  shelterOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional - for linking to shelter user account
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Pet', petSchema);

