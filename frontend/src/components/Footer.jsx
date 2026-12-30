import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/products';
import { ShieldCheck, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-[#F8F7F3] border-t border-[#202020]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#202020] flex items-center justify-center border border-[#C6A15B]">
                <span className="font-serif text-lg font-semibold text-[#C6A15B]">J</span>
              </div>
              <div>
                <div className="text-base font-semibold tracking-[0.22em] uppercase text-white">
                  Jagan Store
                </div>
                <div className="text-[10px] tracking-[0.26em] uppercase text-[#C6A15B]">
                  Atelier Electronics
                </div>
              </div>
            </Link>
            <p className="text-sm text-[#F8F7F3]/70 leading-relaxed">
              Curated luxury electronics, flagship smartphones, reference acoustics, and precision
              tools designed for discerning creators and collectors.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#C6A15B] bg-[#202020] px-3 py-1.5 rounded-md border border-[#C6A15B]/25">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Frontend Demonstration Storefront</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B] mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F8F7F3]/75">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="hover:text-[#C6A15B] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B] mb-4">
              Client Services
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F8F7F3]/75">
              <li>
                <Link to="/shop" className="hover:text-[#C6A15B] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#C6A15B] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#C6A15B] transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#C6A15B] transition-colors">
                  Demo Checkout
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C6A15B] transition-colors">
                  About Jagan Store
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C6A15B] transition-colors">
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom Details */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6A15B] mb-4">
              Flagship Atelier
            </h3>
            <ul className="space-y-3 text-sm text-[#F8F7F3]/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C6A15B] mt-0.5 shrink-0" />
                <span>42 Lavelle Road, Indiranagar Luxury District, Bengaluru 560001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <span>+91 80 4120 9900 (Demo)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <span>concierge@jaganstore.demo</span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#F8F7F3]/50 leading-relaxed">
              Note: All product listings, prices in INR (₹), stock statuses, and orders are
              demonstration data stored locally in your browser.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#202020] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F7F3]/55">
          <p>© {new Date().getFullYear()} Jagan Store. All rights reserved (Frontend Demo).</p>
          <p>Crafted with precision in Matte Black &amp; Champagne Gold.</p>
        </div>
      </div>
    </footer>
  );
}
