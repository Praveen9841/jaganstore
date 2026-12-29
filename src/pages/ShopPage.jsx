import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import ProductCard from '../components/ProductCard';
import { formatINR, getDiscountedPrice } from '../utils/formatters';

const MAX_CATALOG_PRICE = 250000;

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialSort = searchParams.get('sort') || 'popular';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState(initialSort);
  const [maxPrice, setMaxPrice] = useState(MAX_CATALOG_PRICE);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
    const sortParam = searchParams.get('sort');
    if (sortParam) setSortBy(sortParam);
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      const effectivePrice = getDiscountedPrice(product.price, product.discountPercentage);
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesPrice = effectivePrice <= maxPrice;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query);

      return matchesCategory && matchesPrice && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      const priceA = getDiscountedPrice(a.price, a.discountPercentage);
      const priceB = getDiscountedPrice(b.price, b.discountPercentage);

      switch (sortBy) {
        case 'price-asc':
          return priceA - priceB;
        case 'price-desc':
          return priceB - priceA;
        case 'newest':
          return new Date(b.releaseDate) - new Date(a.releaseDate);
        case 'popular':
        default:
          return b.popularity - a.popularity;
      }
    });
  }, [searchQuery, selectedCategory, maxPrice, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setMaxPrice(MAX_CATALOG_PRICE);
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="border-b border-[#111111]/10 pb-8 mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
          Complete Catalog
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-1">
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#111111]">
              All Luxury Electronics
            </h1>
            <p className="text-sm text-[#202020]/70 mt-2">
              Showing {filteredProducts.length} of {PRODUCTS.length} curated products. All prices
              and stock statuses are demonstration data.
            </p>
          </div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="bg-white rounded-xl border border-[#111111]/10 p-5 mb-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#202020]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product, brand, or keyword..."
              className="w-full pl-10 pr-9 py-2.5 bg-[#F8F7F3] border border-[#111111]/15 rounded-lg text-sm focus:outline-none focus:border-[#C6A15B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#202020]/50 hover:text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Price Range Slider */}
          <div className="md:col-span-4 flex flex-col gap-1 px-1">
            <div className="flex items-center justify-between text-xs text-[#202020]/80">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#C6A15B]" />
                Max Price
              </span>
              <span className="font-semibold text-[#111111]">{formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={MAX_CATALOG_PRICE}
              step={5000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#C6A15B] cursor-pointer"
            />
          </div>

          {/* Sort Select */}
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="w-full px-3.5 py-2.5 bg-[#F8F7F3] border border-[#111111]/15 rounded-lg text-sm font-medium text-[#111111] focus:outline-none focus:border-[#C6A15B]"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#111111]/8">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#111111] text-[#C6A15B]'
                : 'bg-[#F8F7F3] text-[#202020] hover:bg-[#111111]/10'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.name
                  ? 'bg-[#111111] text-[#C6A15B]'
                  : 'bg-[#F8F7F3] text-[#202020] hover:bg-[#111111]/10'
              }`}
            >
              {cat.name}
            </button>
          ))}

          {(selectedCategory !== 'All' || searchQuery || maxPrice < MAX_CATALOG_PRICE) && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-xs font-medium text-[#C6A15B] hover:underline cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#111111]/10 py-16 px-6 text-center space-y-4">
          <h2 className="text-xl font-semibold text-[#111111]">No matching products found</h2>
          <p className="text-sm text-[#202020]/70 max-w-md mx-auto">
            Try adjusting your search keywords, expanding the maximum price range, or switching
            categories.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#111111] text-white text-sm font-medium hover:bg-[#202020] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
