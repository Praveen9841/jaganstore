import Wishlist from '../models/Wishlist.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { formatProduct } from '../utils/productFormatter.js';
import { findActiveProductByIdentifier } from '../services/pricingService.js';

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
}

async function hydrateWishlist(wishlist) {
  await wishlist.populate('products');
  const activeProducts = wishlist.products.filter((p) => p && p.isActive);
  if (activeProducts.length !== wishlist.products.length) {
    wishlist.products = activeProducts.map((p) => p._id);
    await wishlist.save();
  }
  return activeProducts.map(formatProduct);
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  const items = await hydrateWishlist(wishlist);
  res.status(200).json({ success: true, items });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await findActiveProductByIdentifier(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const wishlist = await getOrCreateWishlist(req.user._id);
  const exists = wishlist.products.some((id) => id.equals(product._id));

  if (exists) {
    wishlist.products = wishlist.products.filter((id) => !id.equals(product._id));
  } else {
    wishlist.products.push(product._id);
  }

  await wishlist.save();
  const items = await hydrateWishlist(wishlist);

  res.status(200).json({
    success: true,
    added: !exists,
    message: exists
      ? `${product.name} removed from wishlist.`
      : `${product.name} saved to wishlist.`,
    items,
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await findActiveProductByIdentifier(productId);
  const wishlist = await getOrCreateWishlist(req.user._id);

  if (product) {
    wishlist.products = wishlist.products.filter((id) => !id.equals(product._id));
  } else {
    wishlist.products = wishlist.products.filter((id) => id.toString() !== productId);
  }

  await wishlist.save();
  const items = await hydrateWishlist(wishlist);

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist.',
    items,
  });
});
