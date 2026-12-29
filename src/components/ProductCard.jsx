import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountedPrice } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [imgError, setImgError] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
  const hasDiscount = product.discountPercentage > 0;

  return (
    <article className="group bg-white rounded-xl border border-[#111111]/8 overflow-hidden flex flex-col transition-all duration-300 hover:border-[#C6A15B]/60 hover:shadow-lg">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-[#F8F7F3] overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#202020] text-[#C6A15B] p-4 text-center">
              <span className="font-serif text-2xl">{product.brand}</span>
              <span className="text-xs text-[#F8F7F3]/70 mt-1">{product.category}</span>
            </div>
          )}
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-[#111111] text-[#C6A15B] text-[11px] font-semibold tracking-wide">
              -{product.discountPercentage}%
            </span>
          )}
          {!product.inStock && (
            <span className="px-2.5 py-1 rounded-full bg-[#202020]/90 text-white text-[11px] font-medium">
              Out of Stock
            </span>
          )}
          {product.inStock && product.isNewArrival && (
            <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#111111] text-[11px] font-semibold border border-[#111111]/10">
              New
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border ${
            wishlisted
              ? 'bg-[#111111] text-[#C6A15B] border-[#C6A15B]'
              : 'bg-white/90 text-[#111111] border-[#111111]/10 hover:bg-[#111111] hover:text-[#C6A15B]'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-[#202020]/60 mb-1.5">
          <span>{product.brand}</span>
          <span className="text-[#C6A15B] font-semibold">{product.availabilityStatus}</span>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="text-base font-semibold text-[#111111] hover:text-[#C6A15B] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="text-xs text-[#202020]/70 mt-1.5 line-clamp-2 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        {/* Price & Actions */}
        <div className="mt-4 pt-4 border-t border-[#111111]/8 flex items-center justify-between gap-3">
          <div>
            <div className="text-lg font-semibold text-[#111111]">
              {formatINR(finalPrice)}
            </div>
            {hasDiscount && (
              <div className="text-xs text-[#202020]/50 line-through">
                {formatINR(product.price)}
              </div>
            )}
          </div>

          {product.inStock ? (
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="px-3.5 py-2 rounded-lg bg-[#111111] text-white text-xs font-medium hover:bg-[#202020] transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>Add to Bag</span>
            </button>
          ) : (
            <Link
              to={`/product/${product.id}`}
              className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] text-[#111111] text-xs font-medium border border-[#111111]/15 hover:border-[#C6A15B] transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
