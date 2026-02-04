const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// Get all products (only available products with stock > 0)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { stock: { $gt: 0 } }; // Only show products with stock > 0
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const products = await Product.find(query)
      .populate('shopOwner', 'firstName lastName email')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('shopOwner');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create product (shop owner only)
router.post('/', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.userId);
    
    // Check if user is a shop owner
    if (user.role !== 'shopOwner') {
      return res.status(403).json({ message: 'Access denied. Shop owner role required to add products.' });
    }
    
    const { name, description, price, image, category, stock } = req.body;
    
    // Validate required fields
    if (!name || !price) {
      return res.status(400).json({ message: 'Name and price are required' });
    }
    
    // Validate price is a positive number
    if (price <= 0) {
      return res.status(400).json({ message: 'Price must be greater than 0' });
    }
    
    // Create product
    const product = new Product({
      name: name,
      description: description || '',
      price: price,
      image: image || '',
      category: category || '',
      stock: stock !== undefined ? stock : 0,
      shopOwner: req.user.userId
    });
    
    await product.save();
    
    // Populate shopOwner before returning
    await product.populate('shopOwner', 'firstName lastName email');
    
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

