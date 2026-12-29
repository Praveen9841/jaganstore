import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Star,
  CheckCircle2,
  Shield,
  Truck,
  Plus,
  Minus,
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountedPrice } from '../utils/formatters';
import ProductCard from '../components/ProductCard';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [quantity, setQuantity] = useState(1);

  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="text-3xl font-semibold text-[#111111]">Product Not Found</h1>
        <p className="text-sm text-[#202020]/70">
          The requested item could not be located in our catalog.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#111111] text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Shop</span>
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const hasDiscount = product.discountPercentage > 0;

  const relatedProducts = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  const handleBuyNowDemo = () => {
    addToCart(product, quantity);
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-[#202020]/60 mb-8">
        <Link to="/" className="hover:text-[#C6A15B]">
          Home
        </Link>
        <span>/</span>
        <Link to={`/category/${product.categorySlug}`} className="hover:text-[#C6A15B]">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#111111] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Image */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-[#111111]/10">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
              {product.brand} · {product.id}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] bg-white px-2.5 py-1 rounded-full border border-[#111111]/10">
              <Star className="w-3.5 h-3.5 fill-[#C6A15B] text-[#C6A15B]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-semibold text-[#111111] mt-2">
            {product.name}
          </h1>

          <p className="text-sm sm:text-base text-[#202020]/75 mt-3 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Price Block */}
          <div className="mt-6 p-5 rounded-xl bg-white border border-[#111111]/10">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-[#111111]">
                {formatINR(finalPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#202020]/45 line-through">
                    {formatINR(product.price)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#111111] text-[#C6A15B] text-xs font-semibold">
                    Save {product.discountPercentage}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#202020]/60 mt-1.5">
              Demonstration pricing inclusive of sample GST · Availability:{' '}
              <span
                className={`font-semibold ${
                  product.inStock ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {product.availabilityStatus}
              </span>
            </p>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-6 space-y-4">
            {product.inStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-[#111111]">Quantity:</span>
                <div className="inline-flex items-center border border-[#111111]/15 rounded-lg bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-[#111111] hover:text-[#C6A15B] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2.5 text-[#111111] hover:text-[#C6A15B] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => addToCart(product, quantity)}
                className={`flex-1 min-w-[200px] py-3.5 px-6 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
                  product.inStock
                    ? 'bg-[#111111] text-white hover:bg-[#202020] cursor-pointer'
                    : 'bg-[#202020]/20 text-[#202020]/50 cursor-not-allowed'
                }`}
              >
                <ShoppingBag className="w-4 h-4 text-[#C6A15B]" />
                <span>{product.inStock ? 'Add to Shopping Bag' : 'Currently Out of Stock'}</span>
              </button>

              {product.inStock && (
                <button
                  type="button"
                  onClick={handleBuyNowDemo}
                  className="py-3.5 px-6 rounded-lg bg-[#C6A15B] text-[#111111] font-semibold text-sm hover:bg-[#D7BA80] transition-colors cursor-pointer"
                >
                  View Bag
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`px-4 py-3.5 rounded-lg border transition-colors flex items-center gap-2 text-sm font-medium cursor-pointer ${
                  wishlisted
                    ? 'bg-[#111111] text-[#C6A15B] border-[#111111]'
                    : 'bg-white text-[#111111] border-[#111111]/15 hover:border-[#C6A15B]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{wishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>
          </div>

          {/* Assurance Badges */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#202020]/75">
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#111111]/8">
              <Truck className="w-4 h-4 text-[#C6A15B] shrink-0" />
              <span>Free demo delivery above ₹10,000</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#111111]/8">
              <Shield className="w-4 h-4 text-[#C6A15B] shrink-0" />
              <span>Frontend demo catalog item</span>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#111111] mb-4">
              Technical Specifications
            </h2>
            <div className="bg-white rounded-xl border border-[#111111]/10 divide-y divide-[#111111]/8">
              {Object.entries(product.specifications).map(([key, val]) => (
                <div
                  key={key}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                >
                  <span className="text-[#202020]/65 font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B]" />
                    {key}
                  </span>
                  <span className="text-[#111111] font-medium sm:text-right">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#111111]/10">
          <h2 className="text-2xl font-semibold text-[#111111] mb-6">
            More from {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
