# CompanionCare Backend Setup Guide

## Step-by-Step Backend Setup with MongoDB

### Prerequisites

- Node.js (v16 or higher) installed
- MongoDB installed locally OR MongoDB Atlas account (cloud)
- Code editor (VS Code recommended)

---

## Step 1: Initialize Node.js Project

1. Open terminal in your project root directory
2. Run:

```bash
npm init -y
```

3. Install core dependencies:

```bash
npm install express mongoose dotenv cors bcryptjs jsonwebtoken
```

4. Install development dependencies:

```bash
npm install --save-dev nodemon
```

---

## Step 2: Set Up MongoDB

### Option A: MongoDB Atlas (Cloud - Recommended)

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a new cluster (free tier)
4. Create database user (username/password)
5. Whitelist your IP address (0.0.0.0/0 for development)
6. Get connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/companioncare`)

### Option B: Local MongoDB

1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. Connection string: `mongodb://localhost:27017/companioncare`

---

## Step 3: Create Project Structure

Create these folders and files:

```
backend/
├── config/
│   └── db.js
├── models/
│   ├── User.js
│   ├── Pet.js
│   ├── Product.js
│   ├── Order.js
│   └── Breed.js
├── routes/
│   ├── auth.js
│   ├── users.js
│   ├── pets.js
│   ├── products.js
│   ├── orders.js
│   └── breeds.js
├── middleware/
│   └── auth.js
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── petController.js
│   ├── productController.js
│   └── orderController.js
├── .env
├── .gitignore
├── server.js
└── package.json
```

---

## Step 4: Create Environment Variables

Create `.env` file in backend folder:

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/companioncare
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

**Important**: Add `.env` to `.gitignore` to keep secrets safe!

---

## Step 5: Configure package.json

Update `package.json` scripts:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

---

## Step 6: Database Connection

Create `config/db.js`:

```javascript
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

## Step 7: Create Main Server File

Create `server.js`:

```javascript
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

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
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/pets", require("./routes/pets"));
app.use("/api/products", require("./routes/products"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/breeds", require("./routes/breeds"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "CompanionCare API is running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

## Step 8: Create MongoDB Models

### User Model (`models/User.js`)

```javascript
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: String,
  address: String,
  role: {
    type: String,
    enum: ["customer", "shopOwner"],
    default: "customer",
  },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

module.exports = mongoose.model("User", userSchema);
```

### Product Model (`models/Product.js`)

```javascript
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  image: String,
  category: String,
  shopOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  reviews: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      rating: Number,
      comment: String,
      date: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Product", productSchema);
```

### Pet Model (`models/Pet.js`)

```javascript
const mongoose = require("mongoose");

const petSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true }, // dog, cat, rabbit, bird
  breed: String,
  age: Number,
  gender: { type: String, enum: ["male", "female"] },
  size: { type: String, enum: ["small", "medium", "large"] },
  description: String,
  images: [String],
  status: {
    type: String,
    enum: ["available", "adopted", "pending"],
    default: "available",
  },
  shelter: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Pet", petSchema);
```

### Order Model (`models/Order.js`)

```javascript
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  items: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      quantity: { type: Number, default: 1 },
      price: Number,
    },
  ],
  subtotal: Number,
  tax: Number,
  total: Number,
  status: {
    type: String,
    enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    default: "pending",
  },
  shopOwners: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", orderSchema);
```

---

## Step 9: Create Authentication Middleware

Create `middleware/auth.js`:

```javascript
const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res
        .status(401)
        .json({ message: "No token, authorization denied" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};

module.exports = auth;
```

---

## Step 10: Create API Routes

### Auth Routes (`routes/auth.js`)

```javascript
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register
router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, address, role } =
      req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Create user
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      phone,
      address,
      role,
    });
    await user.save();

    // Generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check role if specified
    if (role && user.role !== role) {
      return res.status(403).json({ message: "Access denied for this role" });
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

### Products Routes (`routes/products.js`)

```javascript
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const auth = require("../middleware/auth");

// Get all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().populate(
      "shopOwner",
      "firstName lastName email"
    );
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single product
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("shopOwner");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create product (shop owner only)
router.post("/", auth, async (req, res) => {
  try {
    const product = new Product({
      ...req.body,
      shopOwner: req.user.userId,
    });
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

### Orders Routes (`routes/orders.js`)

```javascript
const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const auth = require("../middleware/auth");

// Create order
router.post("/", auth, async (req, res) => {
  try {
    const { items, subtotal, tax, total } = req.body;

    // Extract unique shop owners from items
    const Product = require("../models/Product");
    const shopOwners = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (product && !shopOwners.includes(product.shopOwner.toString())) {
        shopOwners.push(product.shopOwner);
      }
    }

    const order = new Order({
      customer: req.user.userId,
      items,
      subtotal,
      tax,
      total,
      shopOwners,
    });

    await order.save();
    await order.populate("items.product");

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user orders
router.get("/my-orders", auth, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.userId })
      .populate("items.product")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

---

## Step 11: Test the Backend

1. Start the server:

```bash
npm run dev
```

2. Test with Postman or curl:

```bash
# Health check
curl http://localhost:5000/api/health

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123","role":"customer"}'
```

---

## Step 12: Update Frontend to Use Backend

1. Create `api.js` in your frontend root:

```javascript
const API_BASE_URL = "http://localhost:5000/api";

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
    return response.json();
  },

  login: async (email, password, role) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    });
    return response.json();
  },
};

// Products API
export const productsAPI = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/products`);
    return response.json();
  },
};

// Orders API
export const ordersAPI = {
  create: async (orderData, token) => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(orderData),
    });
    return response.json();
  },
};
```

2. Update your HTML files to use the API instead of localStorage

---

## Next Steps

1. Add more routes (pets, breeds, etc.)
2. Add validation (use express-validator)
3. Add error handling middleware
4. Add file upload for images (use multer)
5. Deploy backend (Heroku, Railway, or Render)
6. Update frontend to connect to deployed backend

---

## Common Issues & Solutions

**Issue**: Cannot connect to MongoDB

- Check connection string in .env
- Verify MongoDB is running (if local)
- Check IP whitelist (if Atlas)

**Issue**: CORS errors

- Ensure cors middleware is added
- Check frontend URL is allowed

**Issue**: Port already in use

- Change PORT in .env
- Or kill process using port 5000
