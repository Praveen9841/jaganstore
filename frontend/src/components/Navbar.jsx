import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { cartCount, wishlistCount, categories, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors duration-200 ${
      isActive
        ? 'text-[#C6A15B] font-semibold'
        : 'text-[#111111] hover:text-[#C6A15B] font-medium'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Demo Notice Bar */}
      <div className="bg-[#111111] text-[#F8F7F3] text-[11px] sm:text-xs tracking-widest uppercase py-2 px-4 text-center border-b border-[#202020]">
        <span className="text-[#C6A15B] font-semibold">Jagan Store</span>
        <span className="mx-2 text-white/30">|</span>
        <span>Complimentary Demo Delivery Above ₹10,000 · Frontend Demonstration Storefront</span>
      </div>

      {/* Main Navigation */}
      <div
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#111111]/10 shadow-sm'
            : 'bg-[#F8F7F3]/95 backdrop-blur-md border-[#111111]/8'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 -ml-2 text-[#111111] hover:text-[#C6A15B] transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-3 group"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="w-9 h-9 rounded-full bg-[#111111] flex items-center justify-center border border-[#C6A15B]/60 group-hover:border-[#C6A15B] transition-colors">
                <span className="font-serif text-lg font-semibold text-[#C6A15B] tracking-tight">
                  J
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-base sm:text-lg font-semibold tracking-[0.22em] text-[#111111] uppercase leading-none">
                  Jagan Store
                </span>
                <span className="text-[10px] tracking-[0.26em] text-[#C6A15B] uppercase mt-1 leading-none">
                  Atelier Electronics
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-8">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/shop" className={navLinkClass}>
                Shop All
              </NavLink>

              {/* Categories Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCategoriesOpen(true)}
                onMouseLeave={() => setCategoriesOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((prev) => !prev)}
                  className="flex items-center gap-1 text-sm font-medium tracking-wide text-[#111111] hover:text-[#C6A15B] transition-colors py-2"
                >
                  <span>Categories</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      categoriesOpen ? 'rotate-180 text-[#C6A15B]' : ''
                    }`}
                  />
                </button>

                {categoriesOpen && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[540px]">
                    <div className="bg-white border border-[#111111]/10 shadow-xl rounded-xl p-5 grid grid-cols-2 gap-2">
                      {categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={`/category/${cat.slug}`}
                          onClick={() => setCategoriesOpen(false)}
                          className="group flex items-start gap-3 p-2.5 rounded-lg hover:bg-[#F8F7F3] transition-colors"
                        >
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-11 h-11 rounded-md object-cover bg-[#F8F7F3] shrink-0"
                          />
                          <div>
                            <div className="text-sm font-medium text-[#111111] group-hover:text-[#C6A15B] transition-colors">
                              {cat.name}
                            </div>
                            <div className="text-xs text-[#202020]/60 line-clamp-1">
                              {cat.tagline}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <NavLink to="/about" className={navLinkClass}>
                About
              </NavLink>
              <NavLink to="/contact" className={navLinkClass}>
                Contact
              </NavLink>
            </nav>

            {/* Right Utility Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="p-2 text-[#111111] hover:text-[#C6A15B] transition-colors rounded-full hover:bg-[#111111]/5"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link
                to="/wishlist"
                className="relative p-2 text-[#111111] hover:text-[#C6A15B] transition-colors rounded-full hover:bg-[#111111]/5"
                aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C6A15B] text-[#111111] text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="relative p-2 text-[#111111] hover:text-[#C6A15B] transition-colors rounded-full hover:bg-[#111111]/5"
                aria-label={`Shopping bag (${cartCount} items)`}
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111111] text-[#C6A15B] text-[10px] font-bold flex items-center justify-center border border-[#C6A15B]/50">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link
                to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
                className="p-2 text-[#111111] hover:text-[#C6A15B] transition-colors rounded-full hover:bg-[#111111]/5 flex items-center gap-1.5"
                aria-label={user ? 'My Account' : 'Sign In'}
              >
                <User className="w-5 h-5" />
                {user && (
                  <span className="hidden xl:inline text-xs font-medium max-w-[80px] truncate">
                    {user.role === 'admin' ? 'Admin' : user.name.split(' ')[0]}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#111111]/10 bg-white py-4 px-4 sm:px-6 lg:px-8">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto flex items-center gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#202020]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search smartphones, laptops, headphones, cameras..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8F7F3] border border-[#111111]/15 rounded-lg text-sm text-[#111111] placeholder:text-[#202020]/50 focus:outline-none focus:border-[#C6A15B]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#111111] text-white text-sm font-medium rounded-lg hover:bg-[#202020] transition-colors flex items-center gap-2 shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-[#202020]/60 hover:text-[#111111]"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#111111]/10 bg-white px-4 py-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Jagan Store..."
                className="flex-1 px-3.5 py-2 bg-[#F8F7F3] border border-[#111111]/15 rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#111111] text-white text-sm rounded-lg"
              >
                Go
              </button>
            </form>

            <div className="flex flex-col space-y-3 border-b border-[#111111]/10 pb-4">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                Home
              </Link>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                Shop All Products
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                Wishlist ({wishlistCount})
              </Link>
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                Shopping Bag ({cartCount})
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                About Us
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                Contact Us
              </Link>
              <Link
                to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-[#111111] hover:text-[#C6A15B]"
              >
                {user
                  ? user.role === 'admin'
                    ? 'Admin Panel'
                    : `Account (${user.name.split(' ')[0]})`
                  : 'Sign In / Register'}
              </Link>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C6A15B] mb-3">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/category/${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm text-[#202020] hover:text-[#C6A15B] py-1.5"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
