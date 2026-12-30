import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
};

export default function CheckoutPage() {
  const { user, cartItems, subtotal, deliveryCharge, orderTotal, placeOrder } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const idempotencyKey = useMemo(
    () => `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    []
  );

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-3xl font-semibold text-[#111111]">Your Bag is Empty</h1>
        <p className="text-sm text-[#202020]/70">
          Add at least one demonstration product to your bag before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4 text-[#C6A15B]" />
          <span>Browse Products</span>
        </Link>
      </div>
    );
  }

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (!form.address.trim() || form.address.trim().length < 6) {
      nextErrors.address = 'Please enter a complete delivery address.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'City is required.';
    }
    if (!form.state.trim()) {
      nextErrors.state = 'State is required.';
    }
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      nextErrors.pinCode = 'Please enter a valid 6-digit Indian PIN code.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const order = await placeOrder(
        {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pinCode: form.pinCode.trim(),
        },
        idempotencyKey
      );
      const ref = order.orderNumber || order.orderRef;
      navigate(`/order-confirmation/${ref}`, { state: { order } });
    } catch (err) {
      setSubmitError(err.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border text-sm text-[#111111] focus:outline-none transition-colors ${
      errors[field]
        ? 'border-red-500 focus:border-red-500'
        : 'border-[#111111]/15 focus:border-[#C6A15B]'
    }`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#C6A15B] hover:underline mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shopping Bag</span>
        </Link>
        <h1 className="text-3xl font-semibold text-[#111111]">Demo Checkout</h1>
      </div>

      {/* Prominent Demo Banner */}
      <div className="mb-8 p-4 rounded-xl bg-[#111111] text-[#F8F7F3] border border-[#C6A15B]/50 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
        <div className="text-sm">
          <span className="font-semibold text-[#C6A15B]">
            Frontend Demonstration Mode — No Real Payment:
          </span>{' '}
          No payment gateway (Razorpay, Stripe, PayPal, or UPI) is connected. Submitting this form
          records a demonstration order in your browser&apos;s Local Storage.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Customer Details Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-[#111111]/10 p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-semibold text-[#111111] pb-3 border-b border-[#111111]/10">
            Delivery Information {user ? `(${user.name})` : '(Guest Checkout)'}
          </h2>

          {submitError && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Full Name *
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                placeholder="e.g. Aarav Sharma"
                className={inputClass('fullName')}
              />
              {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="aarav@example.com"
                className={inputClass('email')}
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Phone Number *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                className={inputClass('phone')}
              />
              {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Delivery Address *
              </label>
              <input
                id="address"
                name="address"
                type="text"
                value={form.address}
                onChange={handleChange}
                placeholder="Flat / House No., Street, Landmark"
                className={inputClass('address')}
              />
              {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="city" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                City *
              </label>
              <input
                id="city"
                name="city"
                type="text"
                value={form.city}
                onChange={handleChange}
                placeholder="Bengaluru"
                className={inputClass('city')}
              />
              {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="state" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                State *
              </label>
              <input
                id="state"
                name="state"
                type="text"
                value={form.state}
                onChange={handleChange}
                placeholder="Karnataka"
                className={inputClass('state')}
              />
              {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
            </div>

            <div>
              <label htmlFor="pinCode" className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                PIN Code *
              </label>
              <input
                id="pinCode"
                name="pinCode"
                type="text"
                maxLength={6}
                value={form.pinCode}
                onChange={handleChange}
                placeholder="560001"
                className={inputClass('pinCode')}
              />
              {errors.pinCode && <p className="text-xs text-red-600 mt-1">{errors.pinCode}</p>}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-4 py-4 px-6 rounded-lg bg-[#111111] text-white font-semibold text-sm hover:bg-[#202020] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4 text-[#C6A15B]" />
            <span>{submitting ? 'Confirming Order...' : 'Confirm Order'}</span>
          </button>
        </form>

        {/* Order Review */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#111111]/10 p-6 space-y-5 sticky top-28">
          <h2 className="text-lg font-semibold text-[#111111] pb-3 border-b border-[#111111]/10">
            Ordered Products ({cartItems.length})
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 rounded-lg object-cover bg-[#F8F7F3] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#111111] truncate">{item.name}</p>
                  <p className="text-xs text-[#202020]/60">
                    Qty: {item.quantity} × {formatINR(item.unitPrice)}
                  </p>
                </div>
                <div className="font-semibold text-[#111111] shrink-0">
                  {formatINR(item.lineTotal)}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#111111]/10 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#202020]/75">
              <span>Subtotal</span>
              <span className="font-medium text-[#111111]">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#202020]/75">
              <span>Demo Delivery Charges</span>
              <span className="font-medium text-[#111111]">
                {deliveryCharge === 0 ? 'Complimentary' : formatINR(deliveryCharge)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#111111]/10 flex justify-between items-baseline">
              <span className="text-base font-semibold text-[#111111]">Final Amount</span>
              <span className="text-2xl font-semibold text-[#111111]">
                {formatINR(orderTotal)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
