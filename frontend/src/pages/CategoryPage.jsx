import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { getDiscountedPrice } from '../utils/formatters';

export default function CategoryPage() {
  const { slug } = useParams();
  const { products, categories } = useStore();
  const [sortBy, setSortBy] = useState('popular');

  const category = categories.find((c) => c.slug === slug);

  const categoryProducts = useMemo(() => {
    const list = products.filter((p) => p.categorySlug === slug);
    return [...list].sort((a, b) => {
      const priceA = getDiscountedPrice(a.price, a.discountPercentage);
      const priceB = getDiscountedPrice(b.price, b.discountPercentage);
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'newest') return new Date(b.releaseDate) - new Date(a.releaseDate);
      return b.popularity - a.popularity;
    });
  }, [products, slug, sortBy]);

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="text-3xl font-semibold text-[#111111]">Category Not Found</h1>
        <p className="text-sm text-[#202020]/70">
          The requested collection does not exist in Jagan Store.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#111111] text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Category Banner */}
      <section className="relative bg-[#111111] text-[#F8F7F3] overflow-hidden">
        <div className="absolute inset-0 opacity-25">
          <img
            src={category.image}
            alt={category.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/85 to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#C6A15B] hover:underline mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Collections</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
            {category.name}
          </h1>
          <p className="text-sm sm:text-base text-[#F8F7F3]/75 mt-3 max-w-xl">
            {category.description}
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <p className="text-sm text-[#202020]/70">
            Showing <span className="font-semibold text-[#111111]">{categoryProducts.length}</span>{' '}
            products in {category.name} (Demonstration Data)
          </p>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort category products"
            className="px-3.5 py-2 bg-white border border-[#111111]/15 rounded-lg text-sm font-medium focus:outline-none focus:border-[#C6A15B]"
          >
            <option value="popular">Sort: Most Popular</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Other Categories */}
        <div className="mt-16 pt-10 border-t border-[#111111]/10">
          <h2 className="text-lg font-semibold text-[#111111] mb-4">Explore Other Collections</h2>
          <div className="flex flex-wrap gap-2.5">
            {categories.filter((c) => c.slug !== slug).map((c) => (
              <Link
                key={c.slug}
                to={`/category/${c.slug}`}
                className="px-4 py-2 rounded-lg bg-white border border-[#111111]/10 text-sm font-medium text-[#111111] hover:border-[#C6A15B] hover:text-[#C6A15B] transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
