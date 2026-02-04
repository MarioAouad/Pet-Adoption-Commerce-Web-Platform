# CompanionCare - React Application

## Quick Start Guide

### Prerequisites
- Node.js (v16 or higher) installed
- MongoDB running (local or Atlas)
- npm or yarn package manager

### Step 1: Start the Backend Server

Open a terminal and run:

```bash
cd backend
npm install  # Only needed first time
npm run dev  # Starts backend on http://localhost:5000
```

The backend API will run on **http://localhost:5000**

### Step 2: Start the Frontend Development Server

Open a **new terminal** and run:

```bash
cd frontend
npm install  # Only needed first time
npm run dev  # Starts React app on http://localhost:3000
```

The React app will run on **http://localhost:3000**

### Step 3: View the Application

Open your browser and navigate to:
**http://localhost:3000**

## Available Routes

- `/` - Home page
- `/adopt` - Adopt a pet
- `/shop` - Pet supplies shop
- `/signin` - Sign in page
- `/signup` - Sign up page
- `/profile` - User profile
- `/cart` - Shopping cart
- `/breed` - Pet breeds information
- `/about` - About us page

## Development Commands

### Backend
- `npm run dev` - Start development server with nodemon (auto-restart)
- `npm start` - Start production server

### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Important Notes

1. **Both servers must be running** - The frontend needs the backend API to function properly
2. **MongoDB must be running** - Make sure MongoDB is started before running the backend
3. **Environment Variables** - Make sure your `.env` file in the `backend` folder is configured with your MongoDB connection string

## Troubleshooting

- If port 3000 is already in use, Vite will automatically use the next available port
- If you see API errors, make sure the backend is running on port 5000
- If images don't load, check that the `Images` folder is in the correct location
















