import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountedPrice } from '../utils/formatters';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist, addToCart } = useStore();

  const handleMoveToCart = (product) => {
    if (!product.inStock) return;
    addToCart(product, 1);
    removeFromWishlist(product.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="border-b border-[#111111]/10 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
            Curated Favorites
          </p>
          <h1 className="text-3xl font-semibold text-[#111111] mt-1">Your Saved Wishlist</h1>
        </div>
        <p className="text-sm text-[#202020]/70">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved locally
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#111111]/10 py-16 px-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#F8F7F3] text-[#C6A15B] flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-semibold text-[#111111]">Your wishlist is empty</h2>
          <p className="text-sm text-[#202020]/70 max-w-md mx-auto">
            Save flagship smartphones, audiophile headphones, or studio laptops to revisit them
            anytime.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020] transition-colors"
          >
            <span>Explore Collection</span>
            <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((product) => {
            const finalPrice = getDiscountedPrice(product.price, product.discountPercentage);
            return (
              <div
                key={product.id}
                className="bg-white rounded-xl border border-[#111111]/10 overflow-hidden flex flex-col"
              >
                <Link to={`/product/${product.id}`} className="aspect-[4/3] bg-[#F8F7F3] block">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[11px] uppercase tracking-widest text-[#C6A15B] font-semibold">
                    {product.brand} · {product.availabilityStatus}
                  </span>
                  <Link
                    to={`/product/${product.id}`}
                    className="text-base font-semibold text-[#111111] hover:text-[#C6A15B] mt-1"
                  >
                    {product.name}
                  </Link>
                  <div className="text-lg font-semibold text-[#111111] mt-2">
                    {formatINR(finalPrice)}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#111111]/8 flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={!product.inStock}
                      onClick={() => handleMoveToCart(product)}
                      className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        product.inStock
                          ? 'bg-[#111111] text-white hover:bg-[#202020] cursor-pointer'
                          : 'bg-[#202020]/15 text-[#202020]/50 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#C6A15B]" />
                      <span>{product.inStock ? 'Move to Bag' : 'Out of Stock'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-2.5 rounded-lg border border-[#111111]/15 text-[#202020]/70 hover:text-red-600 hover:border-red-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
