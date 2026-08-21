# BuildRight — Quick Start Guide (5 minutes)

## 1. Install Dependencies

### Frontend
```bash
cd client
npm install
```

### Backend
```bash
cd ../server
npm install
```

## 2. Environment Files

### Frontend (`client/.env`)
```
VITE_API_URL=http://localhost:5000/api
```

### Backend (`server/.env`)
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/buildright
JWT_SECRET=your_secret_key_here_at_least_20_chars_long
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

## 3. Start Both Servers

### Terminal 1 — Frontend
```bash
cd client
npm run dev
```
Opens at **http://localhost:5173**

### Terminal 2 — Backend
```bash
cd server
npm run dev
```
Runs on **http://localhost:5000**

## 4. First Login

Visit **http://localhost:5173** and try:

### Option A: Register New Account
1. Click "Sign In" → "Create one"
2. Fill form as **Customer** or **Supplier**
3. Get redirected to dashboard after registration

### Option B: Use Demo Credentials (after seeding)
Once you run `npm run seed` in the server folder:
- **Customer**: customer@test.com / password123
- **Supplier**: supplier@test.com / password123
- **Admin**: admin@test.com / password123

## 5. Explore Features

### As Customer:
- ✅ Browse Products (`/customer/products`)
- ✅ Add to Cart & Checkout (`/customer/cart` → `/customer/checkout`)
- ✅ View Orders (`/customer/orders`)
- ✅ Public AI Estimator (`/estimator`)
- ✅ Dashboard Stats (`/customer`)

### As Supplier (after approval):
- ✅ View Dashboard (`/supplier`)
- ✅ Full modules coming in Phase 2

### As Admin:
- ✅ View Dashboard (`/admin`)
- ✅ Full modules coming in Phase 3

## 6. Test Public Pages

All fully built and don't require login:
- Home: http://localhost:5173/
- Products: http://localhost:5173/products
- Suppliers: http://localhost:5173/suppliers
- Services: http://localhost:5173/services
- About: http://localhost:5173/about
- Contact: http://localhost:5173/contact
- AI Estimator: http://localhost:5173/estimator

## Troubleshooting

**"Cannot GET /api/..." error?**
→ Backend not running. Start it with `npm run dev` in server folder.

**"CORS error"?**
→ Check `.env` files are correct. Frontend must hit http://localhost:5000 (not 5173).

**"MongoDB connection failed"?**
→ Ensure MongoDB is running locally, or update MONGO_URI in .env to your MongoDB Atlas connection string.

**Styles not loading?**
→ Run `npm install` in client folder again. Tailwind config might need rebuild.

---

**Next:** Read `README.md` for full architecture & Phase 2 roadmap.
