// Seed script to populate database with initial products
// Run with: node seed.js

require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

const products = [
  {
    name: 'Premium Dog Food',
    description: 'High-quality nutrition for adult dogs, 15kg bag',
    price: 39.99,
    image: 'Images/HomePage_GoldenRetriever.jpg',
    category: 'Food',
    stock: 50,
    rating: 4.5
  },
  {
    name: 'Cat Scratching Post',
    description: 'Durable sisal rope scratching post with toy',
    price: 24.99,
    image: 'Images/CatImage.jpg',
    category: 'Toys',
    stock: 30,
    rating: 4.0
  },
  {
    name: 'Interactive Dog Toy',
    description: 'Puzzle toy to keep your dog mentally stimulated',
    price: 18.99,
    image: 'Images/HomePage_GoldenRetriever.jpg',
    category: 'Toys',
    stock: 40,
    rating: 5.0
  },
  {
    name: 'Self-Cleaning Litter Box',
    description: 'Automatic litter box with odor control',
    price: 129.99,
    image: 'Images/CatImage.jpg',
    category: 'Accessories',
    stock: 15,
    rating: 4.5
  },
  {
    name: 'Leash & Collar Set',
    description: 'Durable nylon leash and collar in multiple colors',
    price: 15.99,
    image: 'Images/HomePage_GoldenRetriever.jpg',
    category: 'Accessories',
    stock: 60,
    rating: 4.0
  },
  {
    name: 'Premium Cat Food',
    description: 'Grain-free wet cat food, 24-pack variety',
    price: 33.99,
    image: 'Images/CatImage.jpg',
    category: 'Food',
    stock: 45,
    rating: 5.0
  },
  {
    name: 'Orthopedic Dog Bed',
    description: 'Memory foam bed for joint support, washable cover',
    price: 59.99,
    image: 'Images/HomePage_GoldenRetriever.jpg',
    category: 'Beds',
    stock: 25,
    rating: 4.5
  },
  {
    name: 'Cat Water Fountain',
    description: '2L automatic pet fountain with filters',
    price: 27.99,
    image: 'Images/CatImage.jpg',
    category: 'Accessories',
    stock: 35,
    rating: 4.0
  }
];

const seedProducts = async () => {
  try {
    await connectDB();
    
    // Find or create a shop owner user
    let shopOwner = await User.findOne({ role: 'shopOwner' });
    
    if (!shopOwner) {
      // Create a default shop owner
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('shopowner123', 10);
      
      shopOwner = new User({
        firstName: 'Shop',
        lastName: 'Owner',
        email: 'shopowner@companioncare.com',
        password: hashedPassword,
        role: 'shopOwner',
        phone: '+961 1 234 567',
        address: '123 Shop Street, Beirut'
      });
      
      await shopOwner.save();
      console.log('✅ Created default shop owner:', shopOwner.email);
    }
    
    // Clear existing products (optional - comment out if you want to keep existing)
    // await Product.deleteMany({});
    // console.log('✅ Cleared existing products');
    
    // Add products
    let created = 0;
    let skipped = 0;
    
    for (const productData of products) {
      // Check if product already exists
      const existing = await Product.findOne({ 
        name: productData.name,
        shopOwner: shopOwner._id 
      });
      
      if (!existing) {
        const product = new Product({
          ...productData,
          shopOwner: shopOwner._id
        });
        await product.save();
        created++;
        console.log(`✅ Created: ${product.name}`);
      } else {
        skipped++;
        console.log(`⏭️  Skipped (exists): ${productData.name}`);
      }
    }
    
    console.log('\n📊 Summary:');
    console.log(`   Created: ${created} products`);
    console.log(`   Skipped: ${skipped} products`);
    console.log(`   Shop Owner: ${shopOwner.email}`);
    console.log('\n✅ Seeding completed!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedProducts();

