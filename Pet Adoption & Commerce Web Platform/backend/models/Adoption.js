const mongoose = require('mongoose');

const adoptionSchema = new mongoose.Schema({
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pet: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pet',
    required: false // Allow null for hardcoded pets
  },
  // Store pet info if pet not in database
  petName: String,
  petType: String,
  // Track which shelter this adoption is from
  shelter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional - for linking to shelter user account
  },
  petShelter: String, // Keep for backward compatibility (shelter name)
  // Application details
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  homeType: { type: String, required: true },
  hasPets: { type: String, required: false },
  reason: { type: String, required: false },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Adoption', adoptionSchema);


