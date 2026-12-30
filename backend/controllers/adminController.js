import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { formatCategory, formatProduct } from '../utils/productFormatter.js';
import { cloudinary, configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

function toSlug(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function findProductByAnyId(id) {
  const conditions = [{ sku: id }, { slug: id.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(id)) {
    conditions.unshift({ _id: id });
  }
  return Product.findOne({ $or: conditions });
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalCustomers,
    totalCategories,
    totalOrders,
    statusAggregation,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Category.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Product.find({ isActive: true, stockQuantity: { $lte: 5 } })
      .sort({ stockQuantity: 1 })
      .limit(10),
    Order.find().sort({ createdAt: -1 }).limit(10),
  ]);

  const statusMap = statusAggregation.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    stats: {
      totalProducts,
      totalCustomers,
      totalCategories,
      totalOrders,
      confirmedOrders: statusMap.CONFIRMED || 0,
      processingOrders: statusMap.PROCESSING || 0,
      shippedOrders: statusMap.SHIPPED || 0,
      deliveredOrders: statusMap.DELIVERED || 0,
      cancelledOrders: statusMap.CANCELLED || 0,
    },
    lowStockProducts: lowStockProducts.map(formatProduct),
    recentOrders,
  });
});

// ── Products ─────────────────────────────────────────────────────────────────
export const adminGetProducts = asyncHandler(async (req, res) => {
  const { q, category, active } = req.query;
  const filter = {};
  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { brand: regex }, { sku: regex }];
  }
  if (category) filter.categorySlug = String(category).toLowerCase();
  if (active === 'true') filter.isActive = true;
  if (active === 'false') filter.isActive = false;

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, products: products.map(formatProduct) });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    sku,
    name,
    brand,
    shortDescription,
    description,
    categoryId,
    categorySlug,
    price,
    discountPercentage = 0,
    images,
    specifications = {},
    stockQuantity = 0,
    isFeatured = false,
    isBestSeller = false,
    isNewArrival = false,
    isActive = true,
  } = req.body;

  const category = categoryId
    ? await Category.findById(categoryId)
    : await Category.findOne({ slug: String(categorySlug || '').toLowerCase() });

  if (!category) {
    throw new ApiError(404, 'Valid category is required.');
  }

  const baseSlug = toSlug(name);
  const slug = sku ? `${baseSlug}-${toSlug(sku)}` : `${baseSlug}-${Date.now()}`;

  const product = await Product.create({
    sku: sku ? sku.trim() : undefined,
    name: name.trim(),
    slug,
    brand: brand.trim(),
    shortDescription: shortDescription.trim(),
    description: (description || shortDescription).trim(),
    category: category._id,
    categoryName: category.name,
    categorySlug: category.slug,
    price: Number(price),
    discountPercentage: Number(discountPercentage) || 0,
    images: Array.isArray(images) && images.length > 0 ? images : [],
    specifications,
    stockQuantity: Number(stockQuantity) || 0,
    isFeatured: Boolean(isFeatured),
    isBestSeller: Boolean(isBestSeller),
    isNewArrival: Boolean(isNewArrival),
    isActive: Boolean(isActive),
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: formatProduct(product),
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await findProductByAnyId(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const updatable = [
    'name',
    'brand',
    'shortDescription',
    'description',
    'price',
    'discountPercentage',
    'images',
    'specifications',
    'stockQuantity',
    'isFeatured',
    'isBestSeller',
    'isNewArrival',
    'isActive',
  ];

  for (const field of updatable) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  if (req.body.categoryId || req.body.categorySlug) {
    const category = req.body.categoryId
      ? await Category.findById(req.body.categoryId)
      : await Category.findOne({ slug: String(req.body.categorySlug).toLowerCase() });
    if (!category) throw new ApiError(404, 'Category not found.');
    product.category = category._id;
    product.categoryName = category.name;
    product.categorySlug = category.slug;
  }

  await product.save();
  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product: formatProduct(product),
  });
});

export const updateProductStock = asyncHandler(async (req, res) => {
  const { stockQuantity } = req.body;
  const qty = Number(stockQuantity);
  if (Number.isNaN(qty) || qty < 0) {
    throw new ApiError(400, 'Stock quantity must be a non-negative number.');
  }

  const product = await findProductByAnyId(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  product.stockQuantity = qty;
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Stock quantity updated.',
    product: formatProduct(product),
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await findProductByAnyId(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (req.query.hard === 'true') {
    await product.deleteOne();
    return res.status(200).json({ success: true, message: 'Product permanently deleted.' });
  }

  product.isActive = false;
  await product.save();
  return res.status(200).json({
    success: true,
    message: 'Product deactivated.',
    product: formatProduct(product),
  });
});

export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      400,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.'
    );
  }
  if (!req.file) {
    throw new ApiError(400, 'Please attach an image file.');
  }

  const product = await findProductByAnyId(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  configureCloudinary();

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'jagan-store/products' },
      (err, result) => {
        if (err) reject(err);
        else resolve(result);
      }
    );
    stream.end(req.file.buffer);
  });

  product.images.push(uploadResult.secure_url);
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Image uploaded successfully.',
    imageUrl: uploadResult.secure_url,
    product: formatProduct(product),
  });
});

// ── Categories ───────────────────────────────────────────────────────────────
export const adminGetCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.status(200).json({ success: true, categories: categories.map(formatCategory) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, tagline = '', description, image, isActive = true } = req.body;
  const slug = toSlug(req.body.slug || name);

  const existing = await Category.findOne({ $or: [{ slug }, { name: name.trim() }] });
  if (existing) {
    throw new ApiError(409, 'A category with this name or slug already exists.');
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    tagline: tagline.trim(),
    description: description.trim(),
    image: image.trim(),
    isActive: Boolean(isActive),
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category: formatCategory(category),
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const { name, tagline, description, image, isActive } = req.body;
  if (name !== undefined) category.name = name.trim();
  if (tagline !== undefined) category.tagline = tagline.trim();
  if (description !== undefined) category.description = description.trim();
  if (image !== undefined) category.image = image.trim();
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();
  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category: formatCategory(category),
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (req.query.hard === 'true') {
    await category.deleteOne();
    return res.status(200).json({ success: true, message: 'Category permanently deleted.' });
  }

  category.isActive = false;
  await category.save();
  return res.status(200).json({
    success: true,
    message: 'Category deactivated.',
    category: formatCategory(category),
  });
});

// ── Customers ────────────────────────────────────────────────────────────────
export const adminGetCustomers = asyncHandler(async (req, res) => {
  const { q, status } = req.query;
  const filter = { role: 'customer' };

  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }
  if (status) filter.accountStatus = status;

  const customers = await User.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, customers });
});

export const adminGetCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  const orders = await Order.find({ customer: customer._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, customer, orders });
});

export const adminUpdateCustomerStatus = asyncHandler(async (req, res) => {
  const { accountStatus } = req.body;
  if (!['active', 'suspended'].includes(accountStatus)) {
    throw new ApiError(400, 'Account status must be "active" or "suspended".');
  }

  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  customer.accountStatus = accountStatus;
  await customer.save();

  res.status(200).json({
    success: true,
    message: `Customer account ${accountStatus}.`,
    customer,
  });
});

// ── Orders ───────────────────────────────────────────────────────────────────
export const adminGetOrders = asyncHandler(async (req, res) => {
  const { q, status } = req.query;
  const filter = {};

  if (status) filter.orderStatus = String(status).toUpperCase();
  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'customerInfo.fullName': regex },
      { 'customerInfo.email': regex },
      { 'customerInfo.phone': regex },
    ];
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, orders });
});

export const adminGetOrderDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const conditions = [{ orderNumber: id }];
  if (mongoose.Types.ObjectId.isValid(id)) {
    conditions.unshift({ _id: id });
  }

  const order = await Order.findOne({ $or: conditions });
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }
  res.status(200).json({ success: true, order });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus } = req.body;
  const allowed = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  const nextStatus = String(orderStatus || '').toUpperCase();

  if (!allowed.includes(nextStatus)) {
    throw new ApiError(400, `Invalid order status. Allowed: ${allowed.join(', ')}`);
  }

  const { id } = req.params;
  const conditions = [{ orderNumber: id }];
  if (mongoose.Types.ObjectId.isValid(id)) {
    conditions.unshift({ _id: id });
  }

  const order = await Order.findOne({ $or: conditions });
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const prevStatus = order.orderStatus;
  if (prevStatus === 'DELIVERED' && nextStatus === 'CANCELLED') {
    throw new ApiError(400, 'Delivered orders cannot be cancelled.');
  }

  // Restore inventory when transitioning into CANCELLED
  if (prevStatus !== 'CANCELLED' && nextStatus === 'CANCELLED') {
    await Promise.all(
      order.items.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stockQuantity: item.quantity } })
      )
    );
  }

  order.orderStatus = nextStatus;
  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to ${nextStatus}.`,
    order,
  });
});
