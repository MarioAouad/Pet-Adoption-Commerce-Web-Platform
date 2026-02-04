const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  items: [{
    product: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product',
      required: false // Allow null for hardcoded products not in DB
    },
    quantity: { type: Number, default: 1 },
    price: Number,
    // Store shop owner ID directly in item for easy viewing in DB
    shopOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    // For items without product ID (hardcoded products)
    productName: String,
    productDescription: String
  }],
  subtotal: Number,
  tax: Number,
  total: Number,
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending' 
  },
  shopOwners: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);

