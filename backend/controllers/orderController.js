import crypto from 'crypto';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler } from '../utils/apiError.js';
import {
  calculateDeliveryCharge,
  calculateEffectiveUnitPrice,
  findActiveProductByIdentifier,
} from '../services/pricingService.js';

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `JS-ORD-${y}${m}${d}-${rand}`;
}

export const createOrder = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    phone,
    address,
    city,
    state,
    pinCode,
    items: clientItems,
    idempotencyKey,
  } = req.body;

  // Prevent duplicate order submissions if idempotencyKey is provided
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({ idempotencyKey: String(idempotencyKey).trim() });
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: 'Order already recorded.',
        order: existingOrder,
      });
    }
  }

  let requestedItems = [];
  let userCart = null;

  if (req.user) {
    userCart = await Cart.findOne({ user: req.user._id });
    if (userCart && userCart.items.length > 0) {
      requestedItems = userCart.items.map((entry) => ({
        identifier: entry.product.toString(),
        quantity: entry.quantity,
      }));
    } else if (Array.isArray(clientItems) && clientItems.length > 0) {
      requestedItems = clientItems.map((i) => ({
        identifier: i.productId || i.id,
        quantity: Number(i.quantity) || 1,
      }));
    }
  } else if (Array.isArray(clientItems) && clientItems.length > 0) {
    requestedItems = clientItems.map((i) => ({
      identifier: i.productId || i.id,
      quantity: Number(i.quantity) || 1,
    }));
  }

  if (requestedItems.length === 0) {
    throw new ApiError(400, 'Your bag is empty. Add at least one product before placing an order.');
  }

  // Merge duplicate identifiers in request
  const aggregated = new Map();
  for (const entry of requestedItems) {
    const product = await findActiveProductByIdentifier(entry.identifier);
    if (!product) {
      throw new ApiError(404, `Product "${entry.identifier}" is unavailable or does not exist.`);
    }
    const qty = Math.min(10, Math.max(1, Number(entry.quantity) || 1));
    const key = product._id.toString();
    const prev = aggregated.get(key);
    aggregated.set(key, {
      product,
      quantity: Math.min(10, (prev ? prev.quantity : 0) + qty),
    });
  }

  // Atomic stock reservation with rollback on any failure
  const decremented = [];
  const orderItems = [];

  try {
    for (const { product, quantity } of aggregated.values()) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: product._id,
          isActive: true,
          stockQuantity: { $gte: quantity },
        },
        { $inc: { stockQuantity: -quantity } },
        { new: true }
      );

      if (!updated) {
        throw new ApiError(
          400,
          `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}.`
        );
      }

      decremented.push({ productId: product._id, quantity });

      const unitPrice = calculateEffectiveUnitPrice(updated);
      const lineTotal = unitPrice * quantity;

      orderItems.push({
        product: updated._id,
        sku: updated.sku,
        name: updated.name,
        brand: updated.brand,
        image: Array.isArray(updated.images) && updated.images.length > 0 ? updated.images[0] : '',
        quantity,
        priceSnapshot: updated.price,
        discountPriceSnapshot: unitPrice,
        unitPrice,
        lineTotal,
      });
    }
  } catch (err) {
    // Rollback any stock decrements already performed
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stockQuantity: d.quantity } })
      )
    );
    throw err;
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const deliveryCharge = calculateDeliveryCharge(subtotal);
  const totalAmount = subtotal + deliveryCharge;

  let order;
  try {
    order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: req.user ? req.user._id : null,
      isGuestOrder: !req.user,
      customerInfo: {
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
      },
      deliveryAddress: {
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
      },
      items: orderItems,
      subtotal,
      deliveryCharge,
      totalAmount,
      orderStatus: 'CONFIRMED',
      paymentStatus: 'NOT_REQUIRED',
      ...(idempotencyKey ? { idempotencyKey: String(idempotencyKey).trim() } : {}),
    });
  } catch (err) {
    await Promise.all(
      decremented.map((d) =>
        Product.updateOne({ _id: d.productId }, { $inc: { stockQuantity: d.quantity } })
      )
    );
    throw err;
  }

  // Clear authenticated customer's cart
  if (userCart) {
    userCart.items = [];
    await userCart.save();
  }

  res.status(201).json({
    success: true,
    message: 'Order confirmed (demonstration order — no payment required).',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    orders,
  });
});

export const getOrderByNumber = asyncHandler(async (req, res) => {
  const { orderNumber } = req.params;
  const order = await Order.findOne({ orderNumber });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.customer) {
    const isOwner = req.user && order.customer.equals(req.user._id);
    const isAdmin = req.user && req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw new ApiError(403, 'You are not authorized to view this order.');
    }
  }

  res.status(200).json({
    success: true,
    order,
  });
});
