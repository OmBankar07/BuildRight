// Seeds demo data so the app can be tested end-to-end immediately after setup.
// Run with: npm run seed  (inside /server, with MONGO_URI configured)
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../modules/auth/User.model.js';
import Category from '../models/Category.model.js';
import Product from '../models/Product.model.js';
import { slugify } from './slugify.js';

const CATEGORIES = [
  { name: 'Cement', icon: 'Package' },
  { name: 'Steel', icon: 'Wrench' },
  { name: 'Bricks', icon: 'Blocks' },
  { name: 'Sand & Aggregates', icon: 'Mountain' },
  { name: 'Tiles', icon: 'Grid3x3' },
  { name: 'Paints', icon: 'PaintBucket' },
];

// Same category photos used on the public marketing Products page, reused
// here so seeded products don't render as blank placeholders.
const CATEGORY_IMAGES = {
  'Cement': 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?q=80&w=500&auto=format&fit=crop',
  'Steel': 'https://images.unsplash.com/photo-1611348586804-61bf6c080437?q=80&w=500&auto=format&fit=crop',
  'Bricks': 'https://images.unsplash.com/photo-1590986524029-abc0efe0c9c1?q=80&w=500&auto=format&fit=crop',
  'Sand & Aggregates': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=500&auto=format&fit=crop',
  'Tiles': 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?q=80&w=500&auto=format&fit=crop',
  'Paints': 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?q=80&w=500&auto=format&fit=crop',
};

const SAMPLE_PRODUCTS = [
  { name: 'UltraTech OPC 53 Grade Cement', category: 'Cement', price: 420, unit: 'bag', stock: 500, brand: 'UltraTech' },
  { name: 'TMT Steel Bars Fe 500D (12mm)', category: 'Steel', price: 68500, unit: 'ton', stock: 40, brand: 'Tata Steel' },
  { name: 'Red Clay Bricks (Standard)', category: 'Bricks', price: 8, unit: 'piece', stock: 20000, brand: 'Local' },
  { name: 'River Sand (Fine)', category: 'Sand & Aggregates', price: 55, unit: 'cft', stock: 3000, brand: 'Local' },
  { name: 'Vitrified Floor Tiles 600x600', category: 'Tiles', price: 45, unit: 'sqft', stock: 8000, brand: 'Kajaria' },
  { name: 'Asian Paints Exterior Emulsion', category: 'Paints', price: 3200, unit: '20L drum', stock: 150, brand: 'Asian Paints' },
  { name: '20mm Coarse Aggregate', category: 'Sand & Aggregates', price: 42, unit: 'cft', stock: 4000, brand: 'Local' },
  { name: 'PVC Pipes (4 inch)', category: 'Steel', price: 380, unit: 'piece', stock: 600, brand: 'Supreme' },
];

async function seed() {
  await connectDB();
  console.log('Seeding BuildRight demo data...');

  // --- Users ---
  const users = [
    { name: 'Demo Customer', email: 'customer@test.com', phone: '9000000001', password: 'password123', role: 'customer' },
    { name: 'Demo Supplier', email: 'supplier@test.com', phone: '9000000002', password: 'password123', role: 'supplier',
      supplierProfile: { companyName: 'BuildRight Materials Co.', approved: true } },
    { name: 'Demo Admin', email: 'admin@test.com', phone: '9000000003', password: 'password123', role: 'admin' },
  ];

  const createdUsers = {};
  for (const u of users) {
    let user = await User.findOne({ email: u.email });
    if (!user) {
      user = await User.create(u);
      console.log(`  Created user: ${u.email} (${u.role})`);
    } else {
      console.log(`  User already exists: ${u.email}`);
    }
    if (u.role === 'supplier' && user.status !== 'active') {
      user.status = 'active';
      user.supplierProfile = { ...user.supplierProfile, approved: true, companyName: u.supplierProfile.companyName };
      await user.save();
    }
    createdUsers[u.role] = user;
  }

  // --- Categories ---
  const categoryMap = {};
  for (const c of CATEGORIES) {
    let cat = await Category.findOne({ name: c.name });
    if (!cat) {
      cat = await Category.create({ ...c, slug: slugify(c.name) });
      console.log(`  Created category: ${c.name}`);
    }
    categoryMap[c.name] = cat;
  }

  // --- Products (owned by the demo supplier) ---
  for (const p of SAMPLE_PRODUCTS) {
    const image = CATEGORY_IMAGES[p.category];
    const existing = await Product.findOne({ name: p.name });
    if (existing) {
      if (!existing.images?.length && image) {
        existing.images = [image];
        await existing.save();
        console.log(`  Backfilled image: ${p.name}`);
      }
      continue;
    }
    await Product.create({
      name: p.name,
      slug: slugify(p.name),
      description: `${p.name} — quality-checked, sourced from verified manufacturers. Bulk pricing available.`,
      category: categoryMap[p.category]._id,
      supplier: createdUsers.supplier._id,
      brand: p.brand,
      price: p.price,
      unit: p.unit,
      stock: p.stock,
      images: image ? [image] : [],
      status: 'active',
    });
    console.log(`  Created product: ${p.name}`);
  }

  console.log('\nDone. Demo logins:');
  console.log('  Customer -> customer@test.com / password123');
  console.log('  Supplier -> supplier@test.com / password123');
  console.log('  Admin    -> admin@test.com / password123');

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
