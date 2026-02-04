# How to View Your Data in MongoDB Compass

## Step 1: Open MongoDB Compass

1. Open MongoDB Compass (you already have it installed)
2. You should see the connection screen

## Step 2: Connect to Your Local MongoDB

### Connection String:

```
mongodb://localhost:27017
```

**OR** simply click "Fill in connection fields individually" and use:

- **Hostname**: `localhost`
- **Port**: `27017`
- Leave authentication empty (unless you set it up)

Then click **"Connect"**

## Step 3: View Your Database

1. After connecting, you'll see a list of databases on the left
2. Look for **`companioncare`** database
3. Click on it to expand

## Step 4: View Collections (Tables)

Inside the `companioncare` database, you'll see collections:

### Collections You Should See:

1. **`users`** - All registered users

   - Contains: firstName, lastName, email, password (hashed), role, phone, address

2. **`products`** - Products from shop owners

   - Contains: name, description, price, image, shopOwner, etc.

3. **`orders`** - All orders placed

   - Contains: customer, items, subtotal, tax, total, status

4. **`pets`** - Pet listings (when you add pets)
   - Contains: name, type, breed, age, gender, size, status

## Step 5: View Documents (Records)

1. Click on any collection (e.g., `users`)
2. You'll see a list of documents (records)
3. Click on a document to see its details

## Example: Viewing a User

After registering a user, you should see something like:

```json
{
  "_id": ObjectId("..."),
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "$2a$10$...",  // Hashed password
  "role": "customer",
  "phone": "+1234567890",
  "address": "123 Main St",
  "createdAt": ISODate("2025-01-18T...")
}
```

## Example: Viewing an Order

After placing an order, you should see:

```json
{
  "_id": ObjectId("..."),
  "customer": ObjectId("..."),  // Reference to user
  "items": [
    {
      "product": ObjectId("..."),  // Reference to product
      "quantity": 1,
      "price": 39.99
    }
  ],
  "subtotal": 39.99,
  "tax": 3.99,
  "total": 43.98,
  "status": "pending",
  "createdAt": ISODate("2025-01-18T...")
}
```

## Quick Test

1. **Register a new user** on your website
2. **Refresh MongoDB Compass** (click the refresh button)
3. **Open `companioncare` → `users` collection**
4. You should see your new user!

## Troubleshooting

### Can't see `companioncare` database?

- Make sure you've registered a user or created an order
- MongoDB creates databases when you first save data
- Try registering a user first, then check again

### Can't connect to MongoDB?

- Make sure MongoDB service is running
- Check if port 27017 is correct
- Try restarting MongoDB service

### Database is empty?

- Make sure your backend server is running
- Check backend console for errors
- Try creating a user/order through your website

## Tips

- **Refresh button**: Click the refresh icon to see new data
- **Filter**: Use the filter bar to search for specific documents
- **View mode**: Switch between List, Table, and JSON view
- **Edit**: You can edit documents directly in Compass (be careful!)

## What to Look For

After testing your app, you should see:

- ✅ Users in `users` collection
- ✅ Orders in `orders` collection (after checkout)
- ✅ Products in `products` collection (if shop owners add products)

Happy exploring! 🎉
