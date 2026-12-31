import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isApiConfigured } from '../services/api';

export default function LoginPage() {
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isApiConfigured) {
      setError('Backend API URL (VITE_API_BASE_URL) is not configured.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      const target =
        location.state?.from || (loggedInUser?.role === 'admin' ? '/admin' : '/account');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-white rounded-2xl border border-[#111111]/10 p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
          Client Access
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">Sign In</h1>
        <p className="text-sm text-[#202020]/70 mt-1.5">
          Access your saved bag, wishlist, and order history.
        </p>

        {error && (
          <div className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#202020]/75 mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2.5 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-4 h-4 text-[#C6A15B]" />
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#111111]/10 text-center text-sm text-[#202020]/70">
          New to Jagan Store?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#111111] hover:text-[#C6A15B] inline-flex items-center gap-1"
          >
            <span>Create Account</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
