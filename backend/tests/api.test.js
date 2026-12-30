import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

let mongod;
let customerToken = '';
let adminToken = '';
let seededProductId = '';
let seededSku = 'JS-PHN-001';
let seededCategoryId = '';
let createdOrderNumber = '';

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_jagan_store';
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());

  // Seed admin
  const adminHash = await bcrypt.hash('AdminPass@123', 10);
  await User.create({
    name: 'Admin User',
    email: 'admin@jaganstore.in',
    phone: '9876543210',
    passwordHash: adminHash,
    role: 'admin',
    accountStatus: 'active',
  });

  // Seed category & product
  const cat = await Category.create({
    name: 'Smartphones',
    slug: 'smartphones',
    tagline: 'Titanium Flagships',
    description: 'Flagship phones',
    image: 'https://example.com/phone.jpg',
    isActive: true,
  });
  seededCategoryId = cat._id.toString();

  const prod = await Product.create({
    sku: seededSku,
    name: 'Aurelia Pro 16 Titanium',
    slug: 'aurelia-pro-16-titanium',
    brand: 'Aurelia',
    shortDescription: 'Flagship titanium smartphone',
    category: cat._id,
    categoryName: cat.name,
    categorySlug: cat.slug,
    price: 134900,
    discountPercentage: 10,
    images: ['https://example.com/aurelia.jpg'],
    specifications: { Display: '6.8" AMOLED' },
    stockQuantity: 5,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    isActive: true,
  });
  seededProductId = prod._id.toString();
});

after(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

describe('Jagan Store Backend API Suite', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register creates a customer and blocks role escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      phone: '9876543211',
      password: 'Password123',
      role: 'admin',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'customer');
    assert.ok(res.body.token);
    customerToken = res.body.token;
  });

  it('POST /api/auth/register rejects duplicate email and invalid data', async () => {
    const dup = await request(app).post('/api/auth/register').send({
      name: 'Aarav Duplicate',
      email: 'aarav@example.com',
      phone: '9876543211',
      password: 'Password123',
    });
    assert.equal(dup.status, 409);

    const invalid = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      phone: '123',
      password: '12',
    });
    assert.equal(invalid.status, 400);
  });

  it('POST /api/auth/login, GET /api/auth/me, and POST /api/auth/logout work', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'aarav@example.com',
      password: 'Password123',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'aarav@example.com');

    const logoutRes = await request(app).post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);
  });

  it('GET /api/products and GET /api/products/:id return seeded products', async () => {
    const listRes = await request(app).get('/api/products?q=Aurelia');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.products.length, 1);

    const bySku = await request(app).get(`/api/products/${seededSku}`);
    assert.equal(bySku.status, 200);
    assert.equal(bySku.body.product.name, 'Aurelia Pro 16 Titanium');

    const notFound = await request(app).get('/api/products/JS-DOES-NOT-EXIST');
    assert.equal(notFound.status, 404);
  });

  it('Customer cannot access admin endpoints (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(res.status, 403);
  });

  it('Cart and Wishlist operations work for authenticated customer', async () => {
    const addCart = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: seededSku, quantity: 2 });
    assert.equal(addCart.status, 200);
    assert.equal(addCart.body.cartCount, 2);
    // 134900 * 0.9 = 121410 * 2 = 242820
    assert.equal(addCart.body.subtotal, 242820);
    assert.equal(addCart.body.deliveryCharge, 0);

    const wishRes = await request(app)
      .post('/api/wishlist/toggle')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: seededSku });
    assert.equal(wishRes.status, 200);
    assert.equal(wishRes.body.added, true);
    assert.equal(wishRes.body.items.length, 1);
  });

  it('Registered checkout creates CONFIRMED order with NOT_REQUIRED payment and deducts stock', async () => {
    const idempotencyKey = 'idem-test-001';
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        fullName: 'Aarav Sharma',
        email: 'aarav@example.com',
        phone: '9876543211',
        address: '42 Lavelle Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560001',
        idempotencyKey,
      });

    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.orderStatus, 'CONFIRMED');
    assert.equal(orderRes.body.order.paymentStatus, 'NOT_REQUIRED');
    assert.equal(orderRes.body.order.totalAmount, 242820);
    createdOrderNumber = orderRes.body.order.orderNumber;

    // Duplicate submission with same idempotencyKey does not create a second order
    const dupRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        fullName: 'Aarav Sharma',
        email: 'aarav@example.com',
        phone: '9876543211',
        address: '42 Lavelle Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560001',
        idempotencyKey,
      });
    assert.equal(dupRes.status, 200);
    assert.equal(dupRes.body.duplicate, true);

    // Order history contains the order
    const histRes = await request(app)
      .get('/api/orders/my-orders')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(histRes.status, 200);
    assert.equal(histRes.body.orders.length, 1);
  });

  it('Guest checkout works and rejects insufficient stock', async () => {
    // Stock left is 5 - 2 = 3. Requesting 4 should fail!
    const failRes = await request(app).post('/api/orders').send({
      fullName: 'Guest User',
      email: 'guest@example.com',
      phone: '9876543212',
      address: '10 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      items: [{ productId: seededSku, quantity: 4 }],
    });
    assert.equal(failRes.status, 400);

    // Requesting 1 should succeed
    const okRes = await request(app).post('/api/orders').send({
      fullName: 'Guest User',
      email: 'guest@example.com',
      phone: '9876543212',
      address: '10 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      items: [{ productId: seededSku, quantity: 1 }],
    });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.order.isGuestOrder, true);
    assert.equal(okRes.body.order.paymentStatus, 'NOT_REQUIRED');
  });

  it('Admin login, dashboard stats, product/category/customer/order management work', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@jaganstore.in',
      password: 'AdminPass@123',
    });
    assert.equal(loginRes.status, 200);
    adminToken = loginRes.body.token;

    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.stats.totalOrders, 2);
    assert.equal(dashRes.body.stats.confirmedOrders, 2);
    assert.equal(dashRes.body.lowStockProducts.length, 1);

    // Update stock
    const stockRes = await request(app)
      .patch(`/api/admin/products/${seededProductId}/stock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ stockQuantity: 15 });
    assert.equal(stockRes.status, 200);
    assert.equal(stockRes.body.product.stockQuantity, 15);

    // Update order status
    const statusRes = await request(app)
      .patch(`/api/admin/orders/${createdOrderNumber}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ orderStatus: 'SHIPPED' });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.order.orderStatus, 'SHIPPED');

    // Admin create category
    const catRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Tablets',
        description: 'Pro OLED tablets',
        image: 'https://example.com/tablet.jpg',
      });
    assert.equal(catRes.status, 201);
    assert.equal(catRes.body.category.slug, 'tablets');

    // Admin customer list
    const custRes = await request(app)
      .get('/api/admin/customers')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(custRes.status, 200);
    assert.equal(custRes.body.customers.length, 1);
  });

  it('POST /api/contacts stores contact inquiry', async () => {
    const res = await request(app).post('/api/contacts').send({
      name: 'Priya Nair',
      email: 'priya@example.com',
      subject: 'Private Viewing',
      message: 'I would like to schedule a private audio demo.',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
  });
});
