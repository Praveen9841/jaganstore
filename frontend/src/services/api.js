const RAW_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const isApiConfigured = Boolean(RAW_BASE_URL);

export function getAuthToken() {
  try {
    return window.localStorage.getItem('jagan_store_token') || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem('jagan_store_token', token);
    } else {
      window.localStorage.removeItem('jagan_store_token');
    }
  } catch {
    // Ignore storage errors
  }
}

async function request(path, options = {}) {
  if (!RAW_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured.');
  }

  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${RAW_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const catalogApi = {
  getProducts: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        search.set(key, String(value));
      }
    });
    const qs = search.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (id) => request(`/products/${encodeURIComponent(id)}`),
  getCategories: () => request('/categories'),
  getCategoryBySlug: (slug) => request(`/categories/${encodeURIComponent(slug)}`),
};

export const cartApi = {
  getCart: () => request('/cart'),
  addItem: (productId, quantity = 1) =>
    request('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),
  updateItem: (productId, quantity) =>
    request(`/cart/items/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  removeItem: (productId) =>
    request(`/cart/items/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
  clearCart: () => request('/cart', { method: 'DELETE' }),
  mergeGuestCart: (items) =>
    request('/cart/merge', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
};

export const wishlistApi = {
  getWishlist: () => request('/wishlist'),
  toggleItem: (productId) =>
    request('/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }),
  removeItem: (productId) =>
    request(`/wishlist/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
};

export const orderApi = {
  createOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => request('/orders/my-orders'),
  getOrderByNumber: (orderNumber) =>
    request(`/orders/${encodeURIComponent(orderNumber)}`),
};

export const contactApi = {
  submitContact: (payload) =>
    request('/contacts', { method: 'POST', body: JSON.stringify(payload) }),
};

export const adminApi = {
  getDashboard: () => request('/admin/dashboard'),

  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/products${qs ? `?${qs}` : ''}`);
  },
  createProduct: (payload) =>
    request('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStock: (id, stockQuantity) =>
    request(`/admin/products/${encodeURIComponent(id)}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stockQuantity }),
    }),
  deleteProduct: (id, hard = false) =>
    request(`/admin/products/${encodeURIComponent(id)}${hard ? '?hard=true' : ''}`, {
      method: 'DELETE',
    }),

  getCategories: () => request('/admin/categories'),
  createCategory: (payload) =>
    request('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/admin/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteCategory: (id) =>
    request(`/admin/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  getCustomers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/customers${qs ? `?${qs}` : ''}`);
  },
  updateCustomerStatus: (id, accountStatus) =>
    request(`/admin/customers/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus }),
    }),

  getOrders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/orders${qs ? `?${qs}` : ''}`);
  },
  updateOrderStatus: (id, orderStatus) =>
    request(`/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    }),
};
