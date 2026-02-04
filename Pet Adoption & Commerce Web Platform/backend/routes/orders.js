const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const { items, subtotal, tax, total } = req.body;
    
    // Extract unique shop owners from items (only for items with product IDs)
    const Product = require('../models/Product');
    const shopOwners = [];
    const validItems = [];
    
    for (const item of items) {
      // If item has a product ID, try to find it in database
      if (item.product) {
        try {
          const product = await Product.findById(item.product);
          if (product) {
            const quantity = item.quantity || 1;
            
            // Check if enough stock available
            if (product.stock < quantity) {
              return res.status(400).json({ 
                message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${quantity}` 
              });
            }
            
            // Decrease stock
            product.stock -= quantity;
            await product.save();
            
            // Product exists in database
            validItems.push({
              product: item.product,
              quantity: quantity,
              price: item.price,
              shopOwner: product.shopOwner // Store shop owner directly in item
            });
            
            // Add shop owner if not already in list
            if (product.shopOwner && !shopOwners.includes(product.shopOwner.toString())) {
              shopOwners.push(product.shopOwner);
            }
          } else {
            // Product ID provided but not found - skip or handle as manual item
            console.warn(`Product ${item.product} not found, skipping`);
          }
        } catch (err) {
          console.warn(`Error finding product ${item.product}:`, err.message);
        }
      } else {
        // Item without product ID (hardcoded product) - store manually
        // We'll store it with a special format
        validItems.push({
          product: null, // No product reference
          quantity: item.quantity || 1,
          price: item.price,
          // Store product info directly for manual items
          productName: item.productName || item.name,
          productDescription: item.productDescription || item.description
        });
      }
    }

    // If no valid items, return error
    if (validItems.length === 0) {
      return res.status(400).json({ message: 'No valid items in order' });
    }

    const order = new Order({
      customer: req.user.userId,
      items: validItems,
      subtotal,
      tax,
      total,
      shopOwners: shopOwners.length > 0 ? shopOwners : undefined
    });
    
    await order.save();
    
    // Only populate if items have product references
    if (validItems.some(item => item.product)) {
      await order.populate('items.product');
    }
    
    res.status(201).json(order);
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get user orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.userId })
      .populate({
        path: 'items.product',
        select: 'name description price image'
      })
      .sort({ createdAt: -1 });
    
    // Format orders to include product details even if product was deleted
    const formattedOrders = orders.map(order => ({
      ...order.toObject(),
      items: order.items.map(item => ({
        ...item,
        product: item.product || {
          name: item.productName,
          description: item.productDescription,
          price: item.price
        }
      }))
    }));
    
    res.json(formattedOrders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get shop owner's sales (orders containing their products)
router.get('/my-sales', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user.userId);
    
    // Check if user is a shop owner
    if (user.role !== 'shopOwner') {
      return res.status(403).json({ message: 'Access denied. Shop owner only.' });
    }
    
    // Find all orders that include this shop owner's products
    // Check both: orders with shopOwner in shopOwners array, and items with shopOwner field
    const orders = await Order.find({ 
      $or: [
        { shopOwners: req.user.userId }, // Orders with this shop owner in shopOwners array
        { 'items.shopOwner': req.user.userId } // Orders with items directly linked to this shop owner
      ]
    })
      .populate({
        path: 'customer',
        select: 'firstName lastName email'
      })
      .populate({
        path: 'items.product',
        select: 'name description price image shopOwner'
      })
      .populate({
        path: 'items.shopOwner',
        select: 'firstName lastName email'
      })
      .sort({ createdAt: -1 });
    
    console.log(`📦 Found ${orders.length} orders for shop owner ${req.user.userId}`);
    
    // Filter items to only include products from this shop owner
    const sales = orders.map(order => {
      const shopOwnerItems = order.items.filter(item => {
        // Check if item has shopOwner field directly
        if (item.shopOwner) {
          return item.shopOwner.toString() === req.user.userId.toString() || 
                 (typeof item.shopOwner === 'object' && item.shopOwner._id && item.shopOwner._id.toString() === req.user.userId.toString());
        }
        // Fallback: check if product has shopOwner
        if (item.product && item.product.shopOwner) {
          return item.product.shopOwner.toString() === req.user.userId.toString() || 
                 (typeof item.product.shopOwner === 'object' && item.product.shopOwner._id && item.product.shopOwner._id.toString() === req.user.userId.toString());
        }
        return false;
      });
      
      // Calculate revenue from this shop owner's items only
      const revenue = shopOwnerItems.reduce((sum, item) => {
        return sum + (item.price * (item.quantity || 1));
      }, 0);
      
      return {
        orderId: order._id,
        customer: order.customer,
        items: shopOwnerItems.map(item => ({
          product: item.product,
          quantity: item.quantity || 1,
          price: item.price,
          productName: item.product?.name || item.productName,
          productDescription: item.product?.description || item.productDescription,
          productImage: item.product?.image || 'Images/HomePage_GoldenRetriever.jpg'
        })),
        revenue: revenue,
        orderTotal: order.total,
        status: order.status,
        createdAt: order.createdAt
      };
    }).filter(sale => sale.items.length > 0); // Only include sales with items
    
    console.log(`✅ Returning ${sales.length} sales with items`);
    
    res.json(sales);
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

