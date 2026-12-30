import mongoose from 'mongoose';
import Product from '../models/Product.js';

export const FREE_DELIVERY_THRESHOLD = 10000;
export const STANDARD_DELIVERY_CHARGE = 249;

export function calculateEffectiveUnitPrice(product) {
  if (typeof product.discountPrice === 'number' && product.discountPrice >= 0) {
    return product.discountPrice;
  }
  const discount = product.discountPercentage || 0;
  return discount > 0 ? Math.round(product.price * (1 - discount / 100)) : product.price;
}

export function calculateDeliveryCharge(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_CHARGE;
}

export async function findActiveProductByIdentifier(identifier) {
  if (!identifier) return null;
  const str = String(identifier).trim();
  const conditions = [{ sku: str }, { slug: str.toLowerCase() }];
  if (mongoose.Types.ObjectId.isValid(str)) {
    conditions.unshift({ _id: str });
  }
  return Product.findOne({ isActive: true, $or: conditions });
}
