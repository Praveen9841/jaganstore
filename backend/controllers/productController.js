import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { formatCategory, formatProduct } from '../utils/productFormatter.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    minPrice,
    maxPrice,
    featured,
    bestSeller,
    newArrival,
    discounted,
    sort = 'popular',
    page = 1,
    limit = 100,
  } = req.query;

  const filter = { isActive: true };

  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { brand: regex },
      { categoryName: regex },
      { shortDescription: regex },
    ];
  }

  if (category && category !== 'All') {
    const catValue = String(category).trim();
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { categorySlug: catValue.toLowerCase() },
        { categoryName: new RegExp(`^${catValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      ],
    });
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.discountPrice = {};
    if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
      filter.discountPrice.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
      filter.discountPrice.$lte = Number(maxPrice);
    }
  }

  if (featured === 'true') filter.isFeatured = true;
  if (bestSeller === 'true') filter.isBestSeller = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (discounted === 'true') filter.discountPercentage = { $gt: 0 };

  let sortOption = { popularity: -1, createdAt: -1 };
  switch (sort) {
    case 'price-asc':
      sortOption = { discountPrice: 1 };
      break;
    case 'price-desc':
      sortOption = { discountPrice: -1 };
      break;
    case 'newest':
      sortOption = { releaseDate: -1, createdAt: -1 };
      break;
    case 'popular':
    default:
      sortOption = { popularity: -1, createdAt: -1 };
      break;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 100));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    products: products.map(formatProduct),
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const conditions = [{ sku: id }, { slug: id.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(id)) {
    conditions.unshift({ _id: id });
  }

  const product = await Product.findOne({
    isActive: true,
    $or: conditions,
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  res.status(200).json({
    success: true,
    product: formatProduct(product),
  });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.status(200).json({
    success: true,
    categories: categories.map(formatCategory),
  });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const category = await Category.findOne({ slug: slug.toLowerCase(), isActive: true });
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const products = await Product.find({
    categorySlug: category.slug,
    isActive: true,
  }).sort({ popularity: -1 });

  res.status(200).json({
    success: true,
    category: formatCategory(category),
    products: products.map(formatProduct),
  });
});
