import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { PRODUCTS } from '../data/products';
import {
  getDiscountedPrice,
  calculateDeliveryCharge,
  generateDemoOrderRef,
} from '../utils/formatters';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useLocalStorage('jagan_store_cart', []);
  const [wishlist, setWishlist] = useLocalStorage('jagan_store_wishlist', []);
  const [demoOrders, setDemoOrders] = useLocalStorage('jagan_store_demo_orders', []);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const addToCart = useCallback(
    (product, quantity = 1) => {
      if (!product || !product.inStock) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }

      setCart((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: Math.min(item.quantity + quantity, 10) }
              : item
          );
        }
        return [...prev, { id: product.id, quantity: Math.min(quantity, 10) }];
      });

      showToast(`${product.name} added to your bag.`);
    },
    [setCart, showToast]
  );

  const removeFromCart = useCallback(
    (productId) => {
      setCart((prev) => prev.filter((item) => item.id !== productId));
      showToast('Item removed from your bag.', 'info');
    },
    [setCart, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId, newQuantity) => {
      if (newQuantity <= 0) {
        setCart((prev) => prev.filter((item) => item.id !== productId));
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(Math.max(newQuantity, 1), 10) }
            : item
        )
      );
    },
    [setCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, [setCart]);

  const toggleWishlist = useCallback(
    (product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast(`${product.name} removed from wishlist.`, 'info');
          return prev.filter((id) => id !== product.id);
        }
        showToast(`${product.name} saved to wishlist.`);
        return [...prev, product.id];
      });
    },
    [setWishlist, showToast]
  );

  const removeFromWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast('Removed from wishlist.', 'info');
    },
    [setWishlist, showToast]
  );

  const isInWishlist = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist]
  );

  // Hydrate cart items with live product metadata
  const cartItems = useMemo(() => {
    return cart
      .map((entry) => {
        const product = PRODUCTS.find((p) => p.id === entry.id);
        if (!product) return null;
        const unitPrice = getDiscountedPrice(product.price, product.discountPercentage);
        return {
          ...product,
          quantity: entry.quantity,
          unitPrice,
          lineTotal: unitPrice * entry.quantity,
        };
      })
      .filter(Boolean);
  }, [cart]);

  const wishlistItems = useMemo(() => {
    return wishlist
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
  }, [wishlist]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartItems]
  );

  const deliveryCharge = useMemo(() => calculateDeliveryCharge(subtotal), [subtotal]);
  const orderTotal = subtotal + deliveryCharge;

  const placeDemoOrder = useCallback(
    (customerDetails) => {
      const orderRef = generateDemoOrderRef();
      const newOrder = {
        orderRef,
        isDemoOrder: true,
        createdAt: new Date().toISOString(),
        customer: customerDetails,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          brand: item.brand,
          image: item.image,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
        subtotal,
        deliveryCharge,
        total: orderTotal,
      };

      setDemoOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      return newOrder;
    },
    [cartItems, subtotal, deliveryCharge, orderTotal, setDemoOrders, setCart]
  );

  const value = {
    cartItems,
    cartCount,
    subtotal,
    deliveryCharge,
    orderTotal,
    wishlistItems,
    wishlistCount: wishlistItems.length,
    demoOrders,
    toast,
    dismissToast,
    showToast,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    toggleWishlist,
    removeFromWishlist,
    isInWishlist,
    placeDemoOrder,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
