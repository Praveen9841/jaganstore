import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, FREE_DELIVERY_THRESHOLD } from '../utils/formatters';

export default function CartPage() {
  const {
    cartItems,
    cartCount,
    subtotal,
    deliveryCharge,
    orderTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-[#111111]/10 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
            Your Selection
          </p>
          <h1 className="text-3xl font-semibold text-[#111111] mt-1">Shopping Bag</h1>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-[#202020]/70 hover:text-red-600 transition-colors cursor-pointer self-start sm:self-auto"
          >
            Clear Entire Bag
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#111111]/10 py-16 px-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#F8F7F3] text-[#C6A15B] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-semibold text-[#111111]">Your shopping bag is empty</h2>
          <p className="text-sm text-[#202020]/70 max-w-md mx-auto">
            Explore Jagan Store&apos;s curated collection of flagship smartphones, laptops, and
            audiophile hardware.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020] transition-colors"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-[#111111]/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5"
              >
                <Link
                  to={`/product/${item.id}`}
                  className="w-full sm:w-28 h-40 sm:h-24 rounded-lg overflow-hidden bg-[#F8F7F3] shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <span className="text-[11px] uppercase tracking-widest text-[#C6A15B] font-semibold">
                    {item.brand} · {item.category}
                  </span>
                  <Link
                    to={`/product/${item.id}`}
                    className="block text-base font-semibold text-[#111111] hover:text-[#C6A15B] truncate mt-0.5"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#202020]/65 mt-1">
                    Unit Price: {formatINR(item.unitPrice)}
                  </p>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-5">
                  {/* Quantity Controls */}
                  <div className="inline-flex items-center border border-[#111111]/15 rounded-lg bg-[#F8F7F3]">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="p-2 text-[#111111] hover:text-[#C6A15B] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="p-2 text-[#111111] hover:text-[#C6A15B] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right min-w-[96px]">
                    <div className="text-base font-semibold text-[#111111]">
                      {formatINR(item.lineTotal)}
                    </div>
                  </div>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-2 text-[#202020]/50 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#111111]/10 p-6 space-y-5 sticky top-28">
            <h2 className="text-lg font-semibold text-[#111111] pb-3 border-b border-[#111111]/10">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#202020]/75">
                <span>Total Items</span>
                <span className="font-medium text-[#111111]">{cartCount}</span>
              </div>
              <div className="flex justify-between text-[#202020]/75">
                <span>Subtotal</span>
                <span className="font-medium text-[#111111]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#202020]/75">
                <span>Demo Delivery Charge</span>
                <span className="font-medium text-[#111111]">
                  {deliveryCharge === 0 ? (
                    <span className="text-emerald-700 font-semibold">Complimentary</span>
                  ) : (
                    formatINR(deliveryCharge)
                  )}
                </span>
              </div>

              {subtotal < FREE_DELIVERY_THRESHOLD && (
                <p className="text-xs text-[#C6A15B] bg-[#111111] px-3 py-2 rounded-lg">
                  Add {formatINR(FREE_DELIVERY_THRESHOLD - subtotal)} more for complimentary demo
                  delivery.
                </p>
              )}

              <div className="pt-3 border-t border-[#111111]/10 flex justify-between items-baseline">
                <span className="text-base font-semibold text-[#111111]">Final Total</span>
                <span className="text-2xl font-semibold text-[#111111]">
                  {formatINR(orderTotal)}
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full py-3.5 px-6 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020] transition-colors flex items-center justify-center gap-2"
            >
              <span>Proceed to Demo Checkout</span>
              <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
            </Link>

            <div className="flex items-start gap-2 text-xs text-[#202020]/60 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
              <span>
                Frontend demonstration only. No real payment or external order processing occurs.
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
