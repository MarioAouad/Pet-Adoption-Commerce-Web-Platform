const express = require('express');
const router = express.Router();
const Adoption = require('../models/Adoption');
const auth = require('../middleware/auth');

// Create adoption application
router.post('/', auth, async (req, res) => {
  try {
    const { petId, petName, petType, petBreed, petAge, petSize, petGender, petDescription, petImage, petShelter, shelterOwnerId, firstName, lastName, email, phone, address, homeType, hasPets, reason } = req.body;
    
    // Get user info from token
    const applicant = req.user.userId;
    
    // Get user details from database to fill in if not provided
    const User = require('../models/User');
    const user = await User.findById(applicant);
    
    const Pet = require('../models/Pet');
    let finalPetId = petId;
    let petDocument = null;
    
    // If pet exists in database, get it
    if (petId) {
      petDocument = await Pet.findById(petId).populate('shelterOwner');
      if (petDocument) {
        // Check if pet is already adopted or has a pending application
        if (petDocument.status === 'adopted') {
          return res.status(400).json({ message: 'This pet has already been adopted.' });
        }
        if (petDocument.status === 'pending') {
          return res.status(400).json({ message: 'This pet already has a pending adoption application.' });
        }
        finalPetId = petDocument._id;
        console.log(`✅ Found pet in database: ${petName} (${petDocument._id})`);
      }
    }
    
    // If pet doesn't exist in database, create it
    if (!petDocument && petName) {
      // Check if pet with same name already exists
      let existingPet = await Pet.findOne({ name: petName, type: petType });
      
      if (!existingPet) {
        // Create new pet in database
        // Parse age from text (e.g., "3 years old" -> 3)
        const ageMatch = petAge?.match(/(\d+)/);
        const age = ageMatch ? parseInt(ageMatch[1]) : null;
        
        // Extract image path (handle both full URLs and relative paths)
        let imagePath = '';
        if (petImage) {
          // If it's a full URL, extract the path part
          if (petImage.includes('http')) {
            const url = new URL(petImage);
            imagePath = url.pathname.startsWith('/') ? url.pathname.substring(1) : url.pathname;
          } else {
            // It's already a relative path
            imagePath = petImage;
          }
        }
        
        const newPet = new Pet({
          name: petName,
          type: petType,
          breed: petBreed || '',
          age: age,
          gender: petGender || 'male',
          size: petSize || 'medium',
          description: petDescription || '',
          images: imagePath ? [imagePath] : [],
          status: 'pending', // Set to pending since adoption is being processed
          shelter: petShelter || 'Beirut Shelter',
          shelterOwner: shelterOwnerId || null
        });
        
        await newPet.save();
        finalPetId = newPet._id;
        petDocument = newPet;
        console.log(`✅ Created new pet in database: ${petName} (${newPet._id})`);
      } else {
        finalPetId = existingPet._id;
        petDocument = existingPet;
        console.log(`✅ Found existing pet in database: ${petName} (${existingPet._id})`);
      }
    }
    
    // Find shelter owner - prioritize from pet document, then from request
    let shelterOwner = null;
    if (petDocument && petDocument.shelterOwner) {
      // Get shelter owner from pet document (most reliable)
      if (typeof petDocument.shelterOwner === 'object') {
        shelterOwner = petDocument.shelterOwner;
      } else {
        shelterOwner = await User.findById(petDocument.shelterOwner);
      }
      console.log(`✅ Found shelter owner from pet: ${shelterOwner?.firstName} ${shelterOwner?.lastName}`);
    } else if (shelterOwnerId) {
      // Fallback to shelterOwnerId from request
      shelterOwner = await User.findById(shelterOwnerId);
      console.log(`✅ Found shelter owner from request: ${shelterOwner?.firstName} ${shelterOwner?.lastName}`);
    } else if (petShelter) {
      // Try to find shelter user by name (if shelter name matches user's name/email)
      shelterOwner = await User.findOne({ 
        role: 'shelter',
        $or: [
          { firstName: { $regex: petShelter, $options: 'i' } },
          { lastName: { $regex: petShelter, $options: 'i' } }
        ]
      });
      if (shelterOwner) {
        console.log(`✅ Found shelter owner by name: ${shelterOwner.firstName} ${shelterOwner.lastName}`);
      }
    }
    
    const adoption = new Adoption({
      applicant: applicant,
      pet: finalPetId,
      petName: petName,
      petType: petType,
      firstName: firstName || user?.firstName,
      lastName: lastName || user?.lastName,
      email: email || user?.email,
      phone: phone || user?.phone,
      address: address || user?.address,
      homeType: homeType,
      hasPets: hasPets,
      reason: reason,
      status: 'pending',
      shelter: shelterOwner?._id || null,
      petShelter: petShelter || 'Beirut Shelter'
    });
    
    await adoption.save();
    
    // Mark pet as pending to prevent other applications
    if (petDocument && finalPetId) {
      petDocument.status = 'pending';
      await petDocument.save();
      console.log(`✅ Pet ${petDocument._id} marked as pending after adoption application`);
    } else if (finalPetId) {
      // If petDocument wasn't loaded, update directly
      await Pet.findByIdAndUpdate(finalPetId, { status: 'pending' });
      console.log(`✅ Pet ${finalPetId} marked as pending after adoption application`);
    }
    
    res.status(201).json(adoption);
  } catch (error) {
    console.error('Adoption creation error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get user's adoption applications
router.get('/my-applications', auth, async (req, res) => {
  try {
    const adoptions = await Adoption.find({ applicant: req.user.userId })
      .populate('pet')
      .sort({ createdAt: -1 });
    res.json(adoptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all adoptions (admin/shelter view)
router.get('/', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.userId);
    
    let filter = {};
    
    // If user is a shelter, only show adoptions from their shelter
    if (user.role === 'shelter') {
      filter.shelter = req.user.userId;
    }
    
    const adoptions = await Adoption.find(filter)
      .populate('applicant', 'firstName lastName email')
      .populate('pet')
      .populate('shelter', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(adoptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get shelter's adoptions (for shelter dashboard)
router.get('/shelter/my-adoptions', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const Pet = require('../models/Pet');
    const user = await User.findById(req.user.userId);
    
    if (user.role !== 'shelter') {
      return res.status(403).json({ message: 'Access denied. Shelter role required.' });
    }
    
    // Find all pets owned by this shelter
    const shelterPetIds = await Pet.find({ shelterOwner: req.user.userId }).distinct('_id');
    
    // Find all adoptions where:
    // 1. The adoption's shelter field matches this user, OR
    // 2. The adoption's pet has a shelterOwner that matches this user
    const adoptions = await Adoption.find({
      $or: [
        { shelter: req.user.userId }, // Direct link via adoption.shelter
        { pet: { $in: shelterPetIds } } // Via pet's shelterOwner
      ]
    })
      .populate('applicant', 'firstName lastName email')
      .populate({
        path: 'pet',
        populate: {
          path: 'shelterOwner',
          select: 'firstName lastName email'
        }
      })
      .sort({ createdAt: -1 });
    
    res.json(adoptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update adoption status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const adoption = await Adoption.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    const Pet = require('../models/Pet');
    
    // Update pet status based on adoption status
    if (adoption.pet) {
      if (status === 'approved') {
        // Mark pet as adopted - permanently removed from available pets
        await Pet.findByIdAndUpdate(adoption.pet, { status: 'adopted' });
        console.log(`✅ Pet ${adoption.pet} marked as adopted`);
      } else if (status === 'rejected') {
        // If rejected, mark pet as available again so others can apply
        await Pet.findByIdAndUpdate(adoption.pet, { status: 'available' });
        console.log(`✅ Pet ${adoption.pet} marked as available again after rejection`);
      }
      // If status is still 'pending', pet remains as 'pending'
    }
    
    res.json(adoption);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

