import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, User, Save } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { orderApi } from '../services/api';
import { formatINR } from '../utils/formatters';

export default function AccountPage() {
  const { user, authLoading, logout, updateUserProfile } = useStore();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');

    setOrdersLoading(true);
    orderApi
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSaving(true);
    try {
      await updateUserProfile({ name: name.trim(), phone: phone.trim() });
    } catch (err) {
      setProfileError(err.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#202020]/70">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="border-b border-[#111111]/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
            Client Atelier
          </p>
          <h1 className="text-3xl font-semibold text-[#111111] mt-1">
            Welcome, {user.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#111111]/15 text-xs font-semibold text-[#111111] hover:border-red-400 hover:text-red-600 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Form */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-[#111111]/10 p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#111111]/10">
            <User className="w-4 h-4 text-[#C6A15B]" />
            <h2 className="text-lg font-semibold text-[#111111]">Profile Details</h2>
          </div>

          {profileError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3]/60 border border-[#111111]/10 text-sm text-[#202020]/60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 px-5 rounded-lg bg-[#111111] text-white text-xs font-semibold hover:bg-[#202020] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#C6A15B]" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </form>
        </section>

        {/* Order History */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-[#111111]/10 p-6 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#111111]/10">
            <Package className="w-4 h-4 text-[#C6A15B]" />
            <h2 className="text-lg font-semibold text-[#111111]">Order History</h2>
          </div>

          {ordersLoading ? (
            <p className="text-sm text-[#202020]/65 py-6">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#202020]/70">You have not placed any orders yet.</p>
              <Link
                to="/shop"
                className="inline-block px-5 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold"
              >
                Explore Catalog
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id || order.orderNumber}
                  className="p-4 rounded-xl border border-[#111111]/10 bg-[#F8F7F3]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-sm font-semibold text-[#111111]">
                        {order.orderNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#111111] text-[#C6A15B] text-[10px] font-semibold uppercase tracking-wider">
                        {order.orderStatus}
                      </span>
                    </div>
                    <p className="text-xs text-[#202020]/65">
                      {new Date(order.createdAt).toLocaleString('en-IN')} · {order.items?.length || 0}{' '}
                      item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-base font-semibold text-[#111111]">
                      {formatINR(order.totalAmount)}
                    </span>
                    <Link
                      to={`/order-confirmation/${order.orderNumber}`}
                      state={{ order }}
                      className="px-3.5 py-2 rounded-lg bg-white border border-[#111111]/15 text-xs font-semibold text-[#111111] hover:border-[#C6A15B]"
                    >
                      View Receipt
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
