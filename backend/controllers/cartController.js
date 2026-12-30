import Cart from '../models/Cart.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import { formatProduct } from '../utils/productFormatter.js';
import {
  calculateDeliveryCharge,
  calculateEffectiveUnitPrice,
  findActiveProductByIdentifier,
} from '../services/pricingService.js';

async function hydrateCartResponse(cart) {
  await cart.populate('items.product');

  const validEntries = [];
  const hydratedItems = [];

  for (const entry of cart.items) {
    const product = entry.product;
    if (!product || !product.isActive) continue;
    validEntries.push({ product: product._id, quantity: entry.quantity });

    const formatted = formatProduct(product);
    const unitPrice = calculateEffectiveUnitPrice(product);
    const lineTotal = unitPrice * entry.quantity;

    hydratedItems.push({
      ...formatted,
      quantity: entry.quantity,
      unitPrice,
      lineTotal,
    });
  }

  // Prune any deleted/inactive items if needed
  if (validEntries.length !== cart.items.length) {
    cart.items = validEntries;
    await cart.save();
  }

  const subtotal = hydratedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryCharge = calculateDeliveryCharge(subtotal);
  const totalAmount = subtotal + deliveryCharge;
  const cartCount = hydratedItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: hydratedItems,
    cartCount,
    subtotal,
    deliveryCharge,
    totalAmount,
  };
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const data = await hydrateCartResponse(cart);
  res.status(200).json({ success: true, ...data });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.min(10, Math.max(1, Number(quantity) || 1));

  const product = await findActiveProductByIdentifier(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  if (product.stockQuantity <= 0) {
    throw new ApiError(400, `${product.name} is currently out of stock.`);
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((item) => item.product.equals(product._id));

  const targetQty = existing ? Math.min(10, existing.quantity + qty) : qty;
  if (targetQty > product.stockQuantity) {
    throw new ApiError(
      400,
      `Only ${product.stockQuantity} unit(s) of ${product.name} available in stock.`
    );
  }

  if (existing) {
    existing.quantity = targetQty;
  } else {
    cart.items.push({ product: product._id, quantity: targetQty });
  }

  await cart.save();
  const data = await hydrateCartResponse(cart);

  res.status(200).json({
    success: true,
    message: `${product.name} added to your bag.`,
    ...data,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const qty = Number(req.body.quantity);

  if (Number.isNaN(qty)) {
    throw new ApiError(400, 'Valid quantity is required.');
  }

  const product = await findActiveProductByIdentifier(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const cart = await getOrCreateCart(req.user._id);

  if (qty <= 0) {
    cart.items = cart.items.filter((item) => !item.product.equals(product._id));
  } else {
    const cappedQty = Math.min(10, qty);
    if (cappedQty > product.stockQuantity) {
      throw new ApiError(
        400,
        `Only ${product.stockQuantity} unit(s) of ${product.name} available in stock.`
      );
    }
    const existing = cart.items.find((item) => item.product.equals(product._id));
    if (existing) {
      existing.quantity = cappedQty;
    } else {
      cart.items.push({ product: product._id, quantity: cappedQty });
    }
  }

  await cart.save();
  const data = await hydrateCartResponse(cart);

  res.status(200).json({ success: true, ...data });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await findActiveProductByIdentifier(productId);
  const cart = await getOrCreateCart(req.user._id);

  if (product) {
    cart.items = cart.items.filter((item) => !item.product.equals(product._id));
  } else {
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  }

  await cart.save();
  const data = await hydrateCartResponse(cart);

  res.status(200).json({
    success: true,
    message: 'Item removed from your bag.',
    ...data,
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();

  res.status(200).json({
    success: true,
    items: [],
    cartCount: 0,
    subtotal: 0,
    deliveryCharge: 0,
    totalAmount: 0,
  });
});

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const guestItems = Array.isArray(req.body.items) ? req.body.items : [];
  const cart = await getOrCreateCart(req.user._id);

  for (const guestItem of guestItems) {
    const identifier = guestItem.productId || guestItem.id;
    const reqQty = Math.min(10, Math.max(1, Number(guestItem.quantity) || 1));
    const product = await findActiveProductByIdentifier(identifier);
    if (!product || product.stockQuantity <= 0) continue;

    const existing = cart.items.find((item) => item.product.equals(product._id));
    const mergedQty = Math.min(
      10,
      product.stockQuantity,
      existing ? existing.quantity + reqQty : reqQty
    );

    if (mergedQty <= 0) continue;

    if (existing) {
      existing.quantity = mergedQty;
    } else {
      cart.items.push({ product: product._id, quantity: mergedQty });
    }
  }

  await cart.save();
  const data = await hydrateCartResponse(cart);

  res.status(200).json({
    success: true,
    message: 'Guest cart merged successfully.',
    ...data,
  });
});
