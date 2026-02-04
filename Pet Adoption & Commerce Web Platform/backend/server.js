const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/breeds', require('./routes/breeds'));
app.use('/api/adoptions', require('./routes/adoptions'));

// Health check
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState;
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  
  res.json({ 
    status: 'OK', 
    message: 'CompanionCare API is running',
    database: {
      status: dbStates[dbStatus] || 'unknown',
      name: mongoose.connection.name,
      host: mongoose.connection.host
    }
  });
});

// Test endpoint to check users in database
app.get('/api/test/users', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = require('./models/User');
    const users = await User.find({});
    res.json({
      count: users.length,
      users: users.map(u => ({
        email: u.email,
        role: u.role,
        firstName: u.firstName,
        lastName: u.lastName,
        id: u._id
      })),
      database: mongoose.connection.name
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

