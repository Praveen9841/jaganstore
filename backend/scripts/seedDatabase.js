import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { CATEGORIES, PRODUCTS } from '../../frontend/src/data/products.js';

function toSlug(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getStockFromStatus(product) {
  if (!product.inStock) return 0;
  if (product.availabilityStatus === 'Limited Stock') return 4;
  return 20;
}

async function seedDatabase() {
  await connectDB();
  console.log('Connected to MongoDB for seeding...');

  // 1. Seed initial admin account
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@jaganstore.in').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@StrongPass123';
  const adminName = process.env.ADMIN_NAME || 'Jagan Store Admin';
  const adminPhone = process.env.ADMIN_PHONE || '9876543210';

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await User.create({
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      passwordHash,
      role: 'admin',
      accountStatus: 'active',
    });
    console.log(`Seeded admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // 2. Seed categories from frontend/src/data/products.js
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        name: cat.name,
        slug: cat.slug,
        tagline: cat.tagline || '',
        description: cat.description,
        image: cat.image,
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryMap.set(cat.slug, doc);
  }
  console.log(`Seeded ${categoryMap.size} categories`);

  // 3. Seed products from frontend/src/data/products.js
  let productCount = 0;
  for (const item of PRODUCTS) {
    const categoryDoc = categoryMap.get(item.categorySlug);
    if (!categoryDoc) continue;

    const slug = `${toSlug(item.name)}-${item.id.toLowerCase()}`;
    const discountPrice =
      item.discountPercentage > 0
        ? Math.round(item.price * (1 - item.discountPercentage / 100))
        : item.price;

    await Product.findOneAndUpdate(
      { sku: item.id },
      {
        sku: item.id,
        name: item.name,
        slug,
        brand: item.brand,
        shortDescription: item.shortDescription,
        description: item.shortDescription,
        category: categoryDoc._id,
        categoryName: categoryDoc.name,
        categorySlug: categoryDoc.slug,
        price: item.price,
        discountPercentage: item.discountPercentage || 0,
        discountPrice,
        images: [item.image],
        specifications: item.specifications || {},
        stockQuantity: getStockFromStatus(item),
        isFeatured: Boolean(item.isBestSeller || item.isNewArrival),
        isBestSeller: Boolean(item.isBestSeller),
        isNewArrival: Boolean(item.isNewArrival),
        isActive: true,
        rating: item.rating || 4.8,
        popularity: item.popularity || 80,
        releaseDate: item.releaseDate ? new Date(item.releaseDate) : new Date(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    productCount += 1;
  }
  console.log(`Seeded ${productCount} products`);

  await disconnectDB();
  console.log('Seeding completed successfully.');
}

seedDatabase().catch(async (err) => {
  console.error('Seeding failed:', err);
  await disconnectDB();
  process.exit(1);
});
