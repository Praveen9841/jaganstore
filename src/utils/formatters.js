export function formatINR(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountedPrice(price, discountPercentage = 0) {
  if (!discountPercentage || discountPercentage <= 0) return price;
  return Math.round(price * (1 - discountPercentage / 100));
}

export const FREE_DELIVERY_THRESHOLD = 10000;
export const STANDARD_DEMO_DELIVERY = 249;

export function calculateDeliveryCharge(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DEMO_DELIVERY;
}

export function generateDemoOrderRef() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `JS-DEMO-${randomDigits}`;
}
