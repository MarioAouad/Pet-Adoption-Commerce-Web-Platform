# How to Seed Products Database

## Step 1: Run the Seed Script

In your terminal, navigate to the backend folder and run:

```bash
cd backend
node seed.js
```

## What It Does:

1. **Creates a shop owner** (if one doesn't exist)
   - Email: `shopowner@companioncare.com`
   - Password: `shopowner123`
   - Role: `shopOwner`

2. **Adds 8 products** to the database:
   - Premium Dog Food - $39.99
   - Cat Scratching Post - $24.99
   - Interactive Dog Toy - $18.99
   - Self-Cleaning Litter Box - $129.99
   - Leash & Collar Set - $15.99
   - Premium Cat Food - $33.99
   - Orthopedic Dog Bed - $59.99
   - Cat Water Fountain - $27.99

3. **Each product has:**
   - Name, description, price
   - Stock quantity
   - Rating
   - Category
   - Image path
   - Shop owner reference

## After Seeding:

1. **Check MongoDB Compass:**
   - Go to `companioncare` database
   - Check `products` collection
   - You should see 8 products

2. **Check Shop Page:**
   - Go to Shop page
   - Products should load from backend
   - Hardcoded products will be replaced

3. **Test Ordering:**
   - Add products to cart
   - Checkout
   - Stock should decrease
   - Order should show product details

## Notes:

- Products won't duplicate (checks if exists)
- Stock starts at various amounts (15-60)
- Products are linked to the shop owner
- If you run seed again, it will skip existing products

## Troubleshooting:

**Error: "Cannot find module"**
- Make sure you're in the `backend` folder
- Run `npm install` first

**Error: "MongoDB connection failed"**
- Make sure MongoDB is running
- Check `.env` file has correct `MONGODB_URI`

**Products not showing on shop page:**
- Make sure backend is running
- Check browser console for errors
- Verify products exist in MongoDB


