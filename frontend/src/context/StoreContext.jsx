import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CATEGORIES as FALLBACK_CATEGORIES, PRODUCTS as FALLBACK_PRODUCTS } from '../data/products';
import {
  getDiscountedPrice,
  calculateDeliveryCharge,
  generateDemoOrderRef,
} from '../utils/formatters';
import {
  authApi,
  cartApi,
  catalogApi,
  orderApi,
  wishlistApi,
  getAuthToken,
  setAuthToken,
  isApiConfigured,
} from '../services/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [guestCart, setGuestCart] = useLocalStorage('jagan_store_cart', []);
  const [guestWishlist, setGuestWishlist] = useLocalStorage('jagan_store_wishlist', []);
  const [demoOrders, setDemoOrders] = useLocalStorage('jagan_store_demo_orders', []);

  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [catalogLoading, setCatalogLoading] = useState(false);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(isApiConfigured && getAuthToken()));
  const [serverCart, setServerCart] = useState(null);
  const [serverWishlist, setServerWishlist] = useState([]);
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

  const refreshCatalog = useCallback(async () => {
    if (!isApiConfigured) return;
    setCatalogLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        catalogApi.getProducts({ limit: 100 }),
        catalogApi.getCategories(),
      ]);
      if (Array.isArray(prodRes.products) && prodRes.products.length > 0) {
        setProducts(prodRes.products);
      }
      if (Array.isArray(catRes.categories) && catRes.categories.length > 0) {
        setCategories(catRes.categories);
      }
    } catch {
      // Keep fallback static catalog if backend is unavailable
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const syncAuthenticatedData = useCallback(async () => {
    if (!isApiConfigured || !getAuthToken()) return;
    const [cartRes, wishRes] = await Promise.all([
      cartApi.getCart(),
      wishlistApi.getWishlist(),
    ]);
    setServerCart(cartRes);
    setServerWishlist(wishRes.items || []);
  }, []);

  // Load catalog & restore session on mount
  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    if (!isApiConfigured || !getAuthToken()) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    (async () => {
      try {
        const meRes = await authApi.getMe();
        if (!active) return;
        setUser(meRes.user);
        await syncAuthenticatedData();
      } catch {
        setAuthToken('');
        if (active) {
          setUser(null);
          setServerCart(null);
          setServerWishlist([]);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [syncAuthenticatedData]);

  const handleAuthSuccess = useCallback(
    async (authResponse) => {
      setAuthToken(authResponse.token);
      setUser(authResponse.user);

      // Merge guest cart into MongoDB cart after login
      if (guestCart.length > 0) {
        try {
          const merged = await cartApi.mergeGuestCart(
            guestCart.map((item) => ({ productId: item.id, quantity: item.quantity }))
          );
          setServerCart(merged);
          setGuestCart([]);
        } catch {
          await syncAuthenticatedData();
        }
      } else {
        await syncAuthenticatedData();
      }

      const wishRes = await wishlistApi.getWishlist().catch(() => ({ items: [] }));
      setServerWishlist(wishRes.items || []);
    },
    [guestCart, setGuestCart, syncAuthenticatedData]
  );

  const login = useCallback(
    async (credentials) => {
      const res = await authApi.login(credentials);
      await handleAuthSuccess(res);
      showToast(`Welcome back, ${res.user.name}.`);
      return res.user;
    },
    [handleAuthSuccess, showToast]
  );

  const register = useCallback(
    async (payload) => {
      const res = await authApi.register(payload);
      await handleAuthSuccess(res);
      showToast(`Welcome to Jagan Store, ${res.user.name}.`);
      return res.user;
    },
    [handleAuthSuccess, showToast]
  );

  const logout = useCallback(async () => {
    if (isApiConfigured && getAuthToken()) {
      await authApi.logout().catch(() => {});
    }
    setAuthToken('');
    setUser(null);
    setServerCart(null);
    setServerWishlist([]);
    showToast('You have been logged out.', 'info');
  }, [showToast]);

  const updateUserProfile = useCallback(
    async (payload) => {
      const res = await authApi.updateProfile(payload);
      setUser(res.user);
      showToast('Profile updated successfully.');
      return res.user;
    },
    [showToast]
  );

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!product || !product.inStock) {
        showToast('This item is currently out of stock.', 'error');
        return;
      }

      if (user && isApiConfigured) {
        try {
          const res = await cartApi.addItem(product._id || product.id, quantity);
          setServerCart(res);
          showToast(`${product.name} added to your bag.`);
        } catch (err) {
          showToast(err.message || 'Unable to add item to bag.', 'error');
        }
        return;
      }

      setGuestCart((prev) => {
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
    [user, setGuestCart, showToast]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      if (user && isApiConfigured) {
        try {
          const res = await cartApi.removeItem(productId);
          setServerCart(res);
          showToast('Item removed from your bag.', 'info');
        } catch (err) {
          showToast(err.message || 'Unable to remove item.', 'error');
        }
        return;
      }

      setGuestCart((prev) => prev.filter((item) => item.id !== productId));
      showToast('Item removed from your bag.', 'info');
    },
    [user, setGuestCart, showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId, newQuantity) => {
      if (user && isApiConfigured) {
        try {
          const res = await cartApi.updateItem(productId, newQuantity);
          setServerCart(res);
        } catch (err) {
          showToast(err.message || 'Unable to update quantity.', 'error');
        }
        return;
      }

      if (newQuantity <= 0) {
        setGuestCart((prev) => prev.filter((item) => item.id !== productId));
        return;
      }
      setGuestCart((prev) =>
        prev.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.min(Math.max(newQuantity, 1), 10) }
            : item
        )
      );
    },
    [user, setGuestCart, showToast]
  );

  const clearCart = useCallback(async () => {
    if (user && isApiConfigured) {
      try {
        const res = await cartApi.clearCart();
        setServerCart(res);
      } catch {
        // Ignore
      }
      return;
    }
    setGuestCart([]);
  }, [user, setGuestCart]);

  const toggleWishlist = useCallback(
    async (product) => {
      if (user && isApiConfigured) {
        try {
          const res = await wishlistApi.toggleItem(product._id || product.id);
          setServerWishlist(res.items || []);
          showToast(res.message, res.added ? 'success' : 'info');
        } catch (err) {
          showToast(err.message || 'Unable to update wishlist.', 'error');
        }
        return;
      }

      setGuestWishlist((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast(`${product.name} removed from wishlist.`, 'info');
          return prev.filter((id) => id !== product.id);
        }
        showToast(`${product.name} saved to wishlist.`);
        return [...prev, product.id];
      });
    },
    [user, setGuestWishlist, showToast]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      if (user && isApiConfigured) {
        try {
          const res = await wishlistApi.removeItem(productId);
          setServerWishlist(res.items || []);
          showToast('Removed from wishlist.', 'info');
        } catch (err) {
          showToast(err.message || 'Unable to remove from wishlist.', 'error');
        }
        return;
      }

      setGuestWishlist((prev) => prev.filter((id) => id !== productId));
      showToast('Removed from wishlist.', 'info');
    },
    [user, setGuestWishlist, showToast]
  );

  // Hydrate guest cart items with live/fallback product metadata
  const guestCartItems = useMemo(() => {
    return guestCart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.id || p._id === entry.id);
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
  }, [guestCart, products]);

  const cartItems = user && serverCart ? serverCart.items || [] : guestCartItems;

  const wishlistItems = useMemo(() => {
    if (user) return serverWishlist;
    return guestWishlist
      .map((id) => products.find((p) => p.id === id || p._id === id))
      .filter(Boolean);
  }, [user, serverWishlist, guestWishlist, products]);

  const isInWishlist = useCallback(
    (productId) =>
      wishlistItems.some((item) => item.id === productId || item._id === productId),
    [wishlistItems]
  );

  const cartCount = useMemo(
    () =>
      user && serverCart
        ? serverCart.cartCount ?? 0
        : cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [user, serverCart, cartItems]
  );

  const subtotal = useMemo(
    () =>
      user && serverCart
        ? serverCart.subtotal ?? 0
        : cartItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [user, serverCart, cartItems]
  );

  const deliveryCharge = useMemo(
    () =>
      user && serverCart
        ? serverCart.deliveryCharge ?? 0
        : calculateDeliveryCharge(subtotal),
    [user, serverCart, subtotal]
  );

  const orderTotal = subtotal + deliveryCharge;

  const placeOrder = useCallback(
    async (customerDetails, idempotencyKey) => {
      if (isApiConfigured) {
        const payload = {
          ...customerDetails,
          idempotencyKey,
          items: cartItems.map((item) => ({
            productId: item._id || item.id,
            quantity: item.quantity,
          })),
        };
        const res = await orderApi.createOrder(payload);
        if (user) {
          setServerCart({ items: [], cartCount: 0, subtotal: 0, deliveryCharge: 0, totalAmount: 0 });
        } else {
          setGuestCart([]);
        }
        refreshCatalog();
        return res.order;
      }

      // Fallback local demo order when VITE_API_BASE_URL is not configured
      const orderRef = generateDemoOrderRef();
      const newOrder = {
        orderRef,
        orderNumber: orderRef,
        isDemoOrder: true,
        isGuestOrder: true,
        orderStatus: 'CONFIRMED',
        paymentStatus: 'NOT_REQUIRED',
        createdAt: new Date().toISOString(),
        customer: customerDetails,
        customerInfo: {
          fullName: customerDetails.fullName,
          email: customerDetails.email,
          phone: customerDetails.phone,
        },
        deliveryAddress: {
          address: customerDetails.address,
          city: customerDetails.city,
          state: customerDetails.state,
          pinCode: customerDetails.pinCode,
        },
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
        totalAmount: orderTotal,
      };

      setDemoOrders((prev) => [newOrder, ...prev]);
      setGuestCart([]);
      return newOrder;
    },
    [cartItems, subtotal, deliveryCharge, orderTotal, user, setDemoOrders, setGuestCart, refreshCatalog]
  );

  const value = {
    products,
    categories,
    catalogLoading,
    refreshCatalog,
    user,
    authLoading,
    login,
    register,
    logout,
    updateUserProfile,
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
    placeOrder,
    placeDemoOrder: placeOrder,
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
