import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Truck,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { formatINR, getDiscountedPrice } from '../utils/formatters';

export default function HomePage() {
  const { products, categories } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState(null);

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const specialOffers = products.filter((p) => p.discountPercentage > 0).slice(0, 3);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      setNewsletterStatus({
        type: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    setNewsletterStatus({
      type: 'success',
      message:
        'Thank you for subscribing to the Jagan Store Atelier Dispatch (frontend demo confirmation — no email was sent).',
    });
    setNewsletterEmail('');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#111111] text-[#F8F7F3] overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img
            src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1800&q=80"
            alt="Luxury Electronics Collection"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/90 to-[#111111]/60" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#202020] border border-[#C6A15B]/40 text-xs uppercase tracking-[0.22em] text-[#C6A15B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The 2026 Flagship Collection</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.08]">
              Precision Technology,{' '}
              <span className="font-serif italic text-[#C6A15B] font-normal">
                Curated
              </span>{' '}
              for Modern Living.
            </h1>

            <p className="text-base sm:text-lg text-[#F8F7F3]/75 leading-relaxed max-w-xl">
              Discover titanium smartphones, reference studio audio, creator workstations, and
              architectural speakers at Jagan Store. Engineered for those who value craft.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="px-7 py-3.5 rounded-lg bg-[#C6A15B] text-[#111111] font-semibold text-sm tracking-wide hover:bg-[#D7BA80] transition-colors inline-flex items-center gap-2"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="px-7 py-3.5 rounded-lg border border-white/25 text-white font-medium text-sm tracking-wide hover:border-[#C6A15B] hover:text-[#C6A15B] transition-colors"
              >
                Our Philosophy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
              Curated Departments
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
              Explore by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-medium text-[#111111] hover:text-[#C6A15B] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/category/${category.slug}`}
              className="group relative rounded-xl overflow-hidden bg-[#111111] aspect-[4/3] border border-[#111111]/10"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="w-full h-full object-cover opacity-75 group-hover:scale-105 group-hover:opacity-60 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C6A15B] block mb-1">
                  Collection
                </span>
                <h3 className="text-sm sm:text-base font-semibold text-white group-hover:text-[#C6A15B] transition-colors">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="bg-white border-y border-[#111111]/8 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
                Client Favorites
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
                Best-Selling Flagships
              </h2>
            </div>
            <Link
              to="/shop?sort=popular"
              className="text-sm font-medium text-[#111111] hover:text-[#C6A15B] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Browse Best Sellers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="bg-[#111111] rounded-2xl p-8 sm:p-12 text-[#F8F7F3] border border-[#C6A15B]/30">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
                Limited-Time Atelier Privileges
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-1">
                Special Offers &amp; Seasonal Editions
              </h2>
              <p className="text-sm text-[#F8F7F3]/70 mt-2 max-w-xl">
                Curated savings on signature electronics. All prices shown are demonstration values
                in Indian Rupees (₹).
              </p>
            </div>
            <Link
              to="/shop"
              className="px-5 py-2.5 rounded-lg bg-[#C6A15B] text-[#111111] text-sm font-semibold hover:bg-[#D7BA80] transition-colors inline-flex items-center gap-2 self-start lg:self-auto"
            >
              <span>Explore All Offers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {specialOffers.map((item) => {
              const discounted = getDiscountedPrice(item.price, item.discountPercentage);
              return (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="group bg-[#202020] rounded-xl p-4 border border-white/10 hover:border-[#C6A15B]/60 transition-all flex items-center gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 rounded-lg object-cover shrink-0 bg-[#111111]"
                  />
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded bg-[#C6A15B]/20 text-[#C6A15B] text-[10px] font-semibold uppercase tracking-wider mb-1">
                      Save {item.discountPercentage}%
                    </span>
                    <h3 className="text-sm font-semibold text-white group-hover:text-[#C6A15B] transition-colors truncate">
                      {item.name}
                    </h3>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-base font-semibold text-[#C6A15B]">
                        {formatINR(discounted)}
                      </span>
                      <span className="text-xs text-white/45 line-through">
                        {formatINR(item.price)}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
              Just Unveiled
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
              Latest Arrivals
            </h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-sm font-medium text-[#111111] hover:text-[#C6A15B] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>See All New Arrivals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose Jagan Store */}
      <section className="bg-white border-t border-[#111111]/8 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
              The Jagan Standard
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
              Why Choose Jagan Store
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Award,
                title: 'Curated Luxury Selection',
                desc: 'Every device is handpicked for industrial design, acoustic purity, and flagship build materials.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent INR Pricing',
                desc: 'Clear demonstration pricing in Indian Rupees (₹) with detailed technical specifications.',
              },
              {
                icon: Truck,
                title: 'Complimentary Delivery',
                desc: 'Free demo delivery on all orders above ₹10,000, calculated automatically in your bag.',
              },
              {
                icon: Sparkles,
                title: 'Instant Local Persistence',
                desc: 'Your shopping bag, saved wishlist, and demo orders stay preserved right in your browser.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-xl bg-[#F8F7F3] border border-[#111111]/8 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#111111] text-[#C6A15B] flex items-center justify-center">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#111111]">{item.title}</h3>
                <p className="text-sm text-[#202020]/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="bg-[#202020] rounded-2xl px-6 py-12 sm:px-12 sm:py-16 text-center text-[#F8F7F3] border border-[#C6A15B]/25">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
            Private Dispatch
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-2">
            Join the Jagan Store Atelier List
          </h2>
          <p className="text-sm text-[#F8F7F3]/70 mt-2 max-w-lg mx-auto">
            Receive early announcements on flagship launches and limited-edition hardware.
            (Frontend demonstration form.)
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-8 max-w-md mx-auto flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-lg bg-[#111111] border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#C6A15B]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-[#C6A15B] text-[#111111] text-sm font-semibold hover:bg-[#D7BA80] transition-colors shrink-0 cursor-pointer"
            >
              Subscribe
            </button>
          </form>

          {newsletterStatus && (
            <div
              className={`mt-4 inline-flex items-center gap-2 text-xs px-4 py-2 rounded-lg ${
                newsletterStatus.type === 'success'
                  ? 'bg-[#C6A15B]/15 text-[#C6A15B]'
                  : 'bg-red-500/15 text-red-300'
              }`}
            >
              {newsletterStatus.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{newsletterStatus.message}</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
