import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, PackageCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';

export default function OrderConfirmationPage() {
  const { orderRef } = useParams();
  const location = useLocation();
  const { demoOrders } = useStore();

  const order =
    location.state?.order ||
    demoOrders.find((o) => o.orderRef === orderRef) ||
    demoOrders[0];

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-3xl font-semibold text-[#111111]">No Demo Order Found</h1>
        <p className="text-sm text-[#202020]/70">
          Place a demonstration order from your shopping bag to view a confirmation receipt.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold"
        >
          <span>Explore Products</span>
          <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="bg-white rounded-2xl border border-[#111111]/10 overflow-hidden shadow-sm">
        {/* Top Banner */}
        <div className="bg-[#111111] text-[#F8F7F3] px-6 sm:px-10 py-10 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#C6A15B]/20 text-[#C6A15B] flex items-center justify-center mx-auto border border-[#C6A15B]/50">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#202020] text-[#C6A15B] text-[11px] font-semibold uppercase tracking-[0.2em] border border-[#C6A15B]/30">
            Demonstration Order — Not a Real Purchase
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            Thank You, {order.customer.fullName}
          </h1>
          <p className="text-sm text-[#F8F7F3]/75">
            Your demo order reference is{' '}
            <span className="font-mono font-semibold text-[#C6A15B]">{order.orderRef}</span>
          </p>
        </div>

        {/* Receipt Body */}
        <div className="p-6 sm:p-10 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm bg-[#F8F7F3] p-5 rounded-xl border border-[#111111]/8">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#C6A15B] mb-2">
                Demo Delivery Details
              </h2>
              <p className="font-semibold text-[#111111]">{order.customer.fullName}</p>
              <p className="text-[#202020]/75 mt-1">{order.customer.address}</p>
              <p className="text-[#202020]/75">
                {order.customer.city}, {order.customer.state} — {order.customer.pinCode}
              </p>
              <p className="text-[#202020]/75 mt-1">Phone: {order.customer.phone}</p>
              <p className="text-[#202020]/75">Email: {order.customer.email}</p>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#C6A15B] mb-2">
                Demo Order Metadata
              </h2>
              <p className="text-[#202020]/75">
                <span className="font-medium text-[#111111]">Reference:</span> {order.orderRef}
              </p>
              <p className="text-[#202020]/75 mt-1">
                <span className="font-medium text-[#111111]">Recorded:</span>{' '}
                {new Date(order.createdAt).toLocaleString('en-IN')}
              </p>
              <p className="text-[#202020]/75 mt-1">
                <span className="font-medium text-[#111111]">Status:</span> Saved Locally
                (Frontend Demo)
              </p>
            </div>
          </div>

          {/* Items */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-[#111111] mb-4 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-[#C6A15B]" />
              <span>Items in This Demo Order</span>
            </h2>
            <div className="divide-y divide-[#111111]/10 border border-[#111111]/10 rounded-xl">
              {order.items.map((item) => (
                <div key={item.id} className="p-4 flex items-center gap-4 text-sm">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover bg-[#F8F7F3] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#111111] truncate">{item.name}</p>
                    <p className="text-xs text-[#202020]/60">
                      {item.brand} · Qty {item.quantity} × {formatINR(item.unitPrice)}
                    </p>
                  </div>
                  <div className="font-semibold text-[#111111]">{formatINR(item.lineTotal)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-[#111111]/10 pt-5 space-y-2 text-sm max-w-xs ml-auto">
            <div className="flex justify-between text-[#202020]/75">
              <span>Subtotal</span>
              <span className="font-medium text-[#111111]">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#202020]/75">
              <span>Demo Delivery</span>
              <span className="font-medium text-[#111111]">
                {order.deliveryCharge === 0 ? 'Complimentary' : formatINR(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-[#111111]/10">
              <span className="font-semibold text-[#111111]">Total</span>
              <span className="text-xl font-semibold text-[#111111]">
                {formatINR(order.total)}
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link
              to="/shop"
              className="px-6 py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020] transition-colors inline-flex items-center gap-2"
            >
              <span>Continue Exploring</span>
              <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
            </Link>
            <Link
              to="/"
              className="px-6 py-3 rounded-lg border border-[#111111]/15 text-[#111111] text-sm font-medium hover:border-[#C6A15B] transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
