const express = require('express');
const router = express.Router();
const Pet = require('../models/Pet');
const auth = require('../middleware/auth');

// Get all pets (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { type, age, size, gender, status } = req.query;
    const filter = {};
    
    // By default, only show available pets (unless status is explicitly specified)
    if (status) {
      filter.status = status;
    } else {
      filter.status = 'available'; // Only show available pets by default
    }
    
    if (type) filter.type = type;
    if (age) filter.age = age;
    if (size) filter.size = size;
    if (gender) filter.gender = gender;
    
    const pets = await Pet.find(filter)
      .populate('shelterOwner', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(pets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single pet
router.get('/:id', async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id)
      .populate('shelterOwner', 'firstName lastName email');
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    res.json(pet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create pet (shelter owners only)
router.post('/', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.userId);
    
    // Check if user is a shelter owner
    if (user.role !== 'shelter') {
      return res.status(403).json({ message: 'Access denied. Shelter role required to add pets.' });
    }
    
    const { name, type, breed, age, gender, size, description, images, shelter } = req.body;
    
    // Validate required fields
    if (!name || !type) {
      return res.status(400).json({ message: 'Name and type are required' });
    }
    
    // Create pet
    const pet = new Pet({
      name,
      type,
      breed: breed || '',
      age: age || null,
      gender: gender || 'male',
      size: size || 'medium',
      description: description || '',
      images: images || [],
      status: 'available',
      shelter: shelter || `${user.firstName} ${user.lastName} Shelter`,
      shelterOwner: req.user.userId
    });
    
    await pet.save();
    res.status(201).json(pet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

