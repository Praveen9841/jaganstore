import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isApiConfigured } from '../services/api';

export default function RegisterPage() {
  const { register } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isApiConfigured) {
      setError('Backend API URL (VITE_API_BASE_URL) is not configured.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-white rounded-2xl border border-[#111111]/10 p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
          Join Jagan Store
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
          Create Account
        </h1>
        <p className="text-sm text-[#202020]/70 mt-1.5">
          Save your wishlist, sync your shopping bag, and track your orders.
        </p>

        {error && (
          <div className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              name="name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={handleChange}
              placeholder="Aarav Sharma"
              className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="aarav@example.com"
              className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5"
            >
              Phone Number
            </label>
            <input
              id="reg-phone"
              name="phone"
              type="tel"
              required
              value={form.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5"
            >
              Password
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4 text-[#C6A15B]" />
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#111111]/10 text-center text-sm text-[#202020]/70">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#111111] hover:text-[#C6A15B] inline-flex items-center gap-1"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
