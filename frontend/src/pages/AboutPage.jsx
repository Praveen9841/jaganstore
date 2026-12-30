import { Link } from 'react-router-dom';
import { Award, Layers, Compass, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-[#111111] text-[#F8F7F3] py-20 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C6A15B]">
            Our Heritage &amp; Craft
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold text-white leading-tight">
            Where Architectural Design Meets Flagship Engineering.
          </h1>
          <p className="text-base text-[#F8F7F3]/75 max-w-2xl mx-auto leading-relaxed">
            Jagan Store was conceived as a sanctuary for personal technology—curating only devices
            that unite tactile materials, acoustic fidelity, and enduring performance.
          </p>
        </div>
      </section>

      {/* Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Award,
              title: 'Uncompromising Curation',
              text: 'Rather than overwhelming you with thousands of generic SKUs, we present a focused collection of 24+ standout devices across eight essential categories.',
            },
            {
              icon: Layers,
              title: 'Material Honesty',
              text: 'From Grade-5 brushed titanium and sapphire crystal to CNC-milled aluminum and acoustic wool, every piece in our catalog is chosen for craftsmanship.',
            },
            {
              icon: Compass,
              title: 'Frontend-Only Demonstration',
              text: 'This website is a complete frontend e-commerce experience built with React, Tailwind CSS, and Local Storage—featuring demonstration pricing in INR (₹) and local demo orders.',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white rounded-2xl border border-[#111111]/10 p-8 space-y-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#111111] text-[#C6A15B] flex items-center justify-center">
                <pillar.icon className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-semibold text-[#111111]">{pillar.title}</h2>
              <p className="text-sm text-[#202020]/75 leading-relaxed">{pillar.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 bg-[#202020] text-[#F8F7F3] rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-[#C6A15B]/30">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-semibold text-white">Experience the Collection</h2>
            <p className="text-sm text-[#F8F7F3]/75">
              Browse our flagship smartphones, creator laptops, reference headphones, and precision
              accessories.
            </p>
          </div>
          <Link
            to="/shop"
            className="px-6 py-3.5 rounded-lg bg-[#C6A15B] text-[#111111] font-semibold text-sm hover:bg-[#D7BA80] transition-colors inline-flex items-center gap-2 shrink-0"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
