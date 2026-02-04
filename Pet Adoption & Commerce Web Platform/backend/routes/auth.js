const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, address, role } = req.body;
    
    console.log('📝 Registration attempt:', { email, role, firstName, lastName });
    
    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    // Validate role
    const validRoles = ['customer', 'shopOwner', 'shelter'];
    const userRole = role || 'customer';
    if (!validRoles.includes(userRole)) {
      console.log('❌ Invalid role:', userRole);
      return res.status(400).json({ message: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
    }
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ message: 'User already exists' });
    }

    console.log('✅ Creating new user...');
    // Create user
    const user = new User({ firstName, lastName, email, password, phone, address, role: userRole });
    
    // Validate the user object before saving
    try {
      await user.validate();
      console.log('✅ User validation passed');
    } catch (validationError) {
      console.error('❌ User validation failed:', validationError.message);
      return res.status(400).json({ message: 'Validation error: ' + validationError.message });
    }
    
    // Save user
    try {
      await user.save();
      console.log('✅ User saved successfully:', user.email, 'ID:', user._id);
      
      // Verify user was actually saved by querying it back
      const savedUser = await User.findById(user._id);
      if (!savedUser) {
        console.error('❌ CRITICAL: User was not found after save!');
        return res.status(500).json({ message: 'User was not saved to database' });
      }
      console.log('✅ Verified user exists in database:', savedUser.email);
    } catch (saveError) {
      console.error('❌ Error saving user:', saveError);
      console.error('   Error name:', saveError.name);
      console.error('   Error code:', saveError.code);
      console.error('   Error message:', saveError.message);
      
      if (saveError.code === 11000) {
        return res.status(400).json({ message: 'Email already exists' });
      }
      throw saveError; // Re-throw to be caught by outer catch
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    console.log('✅ Registration successful for:', user.email);
    res.status(201).json({ 
      token, 
      user: { 
        id: user._id, 
        firstName: user.firstName, 
        lastName: user.lastName, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    console.error('   Error name:', error.name);
    console.error('   Error message:', error.message);
    console.error('   Error stack:', error.stack);
    
    // Provide more detailed error messages
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Validation error: ' + error.message });
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    console.log('🔐 Login attempt:', { email, role: role || 'not specified' });
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    console.log('✅ User found:', user.email, 'Role:', user.role);
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('🔑 Password check:', isMatch ? '✅ Match' : '❌ No match');
    
    if (!isMatch) {
      console.log('❌ Password incorrect for:', email);
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check role if specified (warn but don't block if role doesn't match)
    if (role && user.role !== role) {
      console.warn(`Role mismatch: User role is ${user.role}, but ${role} was requested`);
      // Allow login but user will have their actual role from database
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ 
      token, 
      user: { 
        id: user._id, 
        firstName: user.firstName, 
        lastName: user.lastName, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

