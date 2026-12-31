import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { adminApi } from '../services/api';
import { formatINR } from '../utils/formatters';

const ORDER_STATUSES = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminPage() {
  const { user, authLoading, showToast, refreshCatalog } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('');

  // New product form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    categorySlug: 'smartphones',
    price: '',
    discountPercentage: '0',
    stockQuantity: '10',
    image: '',
    shortDescription: '',
  });

  // New category form
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    tagline: '',
    description: '',
    image: '',
  });

  const loadAll = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    try {
      const [dashRes, prodRes, catRes, ordRes, custRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getProducts(),
        adminApi.getCategories(),
        adminApi.getOrders(),
        adminApi.getCustomers(),
      ]);
      setDashboard(dashRes);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      setOrders(ordRes.orders || []);
      setCustomers(custRes.customers || []);
    } catch (err) {
      showToast(err.message || 'Failed to load admin data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!authLoading && user?.role === 'admin') {
      loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, user, loadAll]);

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-sm text-[#202020]/70">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[#111111] text-[#C6A15B] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-semibold text-[#111111]">Administrator Access Required</h1>
        <p className="text-sm text-[#202020]/70">
          Sign in with an administrator account to access the Jagan Store management console.
        </p>
        <Link
          to="/login"
          state={{ from: '/admin' }}
          className="inline-block px-6 py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold hover:bg-[#202020]"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const handleStockChange = async (productId, nextQty) => {
    const qty = Math.max(0, Number(nextQty) || 0);
    try {
      await adminApi.updateStock(productId, qty);
      showToast('Stock updated.');
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Stock update failed.', 'error');
    }
  };

  const handleToggleProductActive = async (product) => {
    try {
      await adminApi.updateProduct(product._id || product.id, { isActive: !product.isActive });
      showToast(`Product ${product.isActive ? 'deactivated' : 'activated'}.`);
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Update failed.', 'error');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createProduct({
        name: newProduct.name.trim(),
        brand: newProduct.brand.trim(),
        categorySlug: newProduct.categorySlug,
        price: Number(newProduct.price),
        discountPercentage: Number(newProduct.discountPercentage) || 0,
        stockQuantity: Number(newProduct.stockQuantity) || 0,
        images: [newProduct.image.trim()],
        shortDescription: newProduct.shortDescription.trim(),
      });
      showToast('Product created.');
      setShowAddProduct(false);
      setNewProduct({
        name: '',
        brand: '',
        categorySlug: categories[0]?.slug || 'smartphones',
        price: '',
        discountPercentage: '0',
        stockQuantity: '10',
        image: '',
        shortDescription: '',
      });
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Failed to create product.', 'error');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createCategory({
        name: newCategory.name.trim(),
        tagline: newCategory.tagline.trim(),
        description: newCategory.description.trim(),
        image: newCategory.image.trim(),
      });
      showToast('Category created.');
      setShowAddCategory(false);
      setNewCategory({ name: '', tagline: '', description: '', image: '' });
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Failed to create category.', 'error');
    }
  };

  const handleToggleCategoryActive = async (cat) => {
    try {
      await adminApi.updateCategory(cat._id, { isActive: !cat.isActive });
      showToast(`Category ${cat.isActive ? 'deactivated' : 'activated'}.`);
      await Promise.all([loadAll(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Update failed.', 'error');
    }
  };

  const handleOrderStatusChange = async (orderNumber, orderStatus) => {
    try {
      await adminApi.updateOrderStatus(orderNumber, orderStatus);
      showToast(`Order ${orderNumber} updated to ${orderStatus}.`);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to update order status.', 'error');
    }
  };

  const handleCustomerStatusToggle = async (customer) => {
    const nextStatus = customer.accountStatus === 'active' ? 'suspended' : 'active';
    try {
      await adminApi.updateCustomerStatus(customer._id, nextStatus);
      showToast(`Customer ${nextStatus}.`);
      await loadAll();
    } catch (err) {
      showToast(err.message || 'Failed to update customer.', 'error');
    }
  };

  const filteredOrders = orderStatusFilter
    ? orders.filter((o) => o.orderStatus === orderStatusFilter)
    : orders;

  const stats = dashboard?.stats || {};

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#111111]/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
            Administrator Console
          </p>
          <h1 className="text-3xl font-semibold text-[#111111] mt-1">Jagan Store Admin</h1>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111111] text-white text-xs font-semibold hover:bg-[#202020] cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#C6A15B] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111111] text-[#C6A15B]'
                  : 'bg-white border border-[#111111]/10 text-[#111111] hover:border-[#C6A15B]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Products', value: stats.totalProducts ?? 0 },
              { label: 'Total Customers', value: stats.totalCustomers ?? 0 },
              { label: 'Total Categories', value: stats.totalCategories ?? 0 },
              { label: 'Total Orders', value: stats.totalOrders ?? 0 },
              { label: 'Confirmed', value: stats.confirmedOrders ?? 0 },
              { label: 'Processing', value: stats.processingOrders ?? 0 },
              { label: 'Shipped', value: stats.shippedOrders ?? 0 },
              { label: 'Delivered', value: stats.deliveredOrders ?? 0 },
              { label: 'Cancelled', value: stats.cancelledOrders ?? 0 },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-white rounded-xl border border-[#111111]/10 p-5"
              >
                <p className="text-[11px] uppercase tracking-wider text-[#202020]/60 font-semibold">
                  {card.label}
                </p>
                <p className="text-2xl font-semibold text-[#111111] mt-1">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Low Stock */}
            <div className="bg-white rounded-xl border border-[#111111]/10 p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#111111]">Low Stock Alerts (≤ 5)</h2>
              {(dashboard?.lowStockProducts || []).length === 0 ? (
                <p className="text-xs text-[#202020]/65">All active products are well stocked.</p>
              ) : (
                <div className="divide-y divide-[#111111]/8">
                  {dashboard.lowStockProducts.map((p) => (
                    <div key={p._id} className="py-2.5 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium text-[#111111]">{p.name}</p>
                        <p className="text-xs text-[#202020]/60">{p.sku || p.brand}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                        {p.stockQuantity} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl border border-[#111111]/10 p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#111111]">Recent Orders</h2>
              {(dashboard?.recentOrders || []).length === 0 ? (
                <p className="text-xs text-[#202020]/65">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-[#111111]/8">
                  {dashboard.recentOrders.slice(0, 6).map((o) => (
                    <div key={o._id} className="py-2.5 flex items-center justify-between text-sm">
                      <div>
                        <p className="font-mono font-semibold text-[#111111]">{o.orderNumber}</p>
                        <p className="text-xs text-[#202020]/60">
                          {o.customerInfo?.fullName} · {o.orderStatus}
                        </p>
                      </div>
                      <span className="font-semibold text-[#111111]">
                        {formatINR(o.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddProduct((prev) => !prev)}
              className="px-4 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C6A15B]" />
              <span>{showAddProduct ? 'Close Form' : 'Add Product'}</span>
            </button>
          </div>

          {showAddProduct && (
            <form
              onSubmit={handleCreateProduct}
              className="bg-white rounded-xl border border-[#111111]/10 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <input
                required
                placeholder="Product Name"
                value={newProduct.name}
                onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                required
                placeholder="Brand"
                value={newProduct.brand}
                onChange={(e) => setNewProduct((p) => ({ ...p, brand: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <select
                value={newProduct.categorySlug}
                onChange={(e) => setNewProduct((p) => ({ ...p, categorySlug: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                required
                type="number"
                min="0"
                placeholder="Price (INR)"
                value={newProduct.price}
                onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                type="number"
                min="0"
                max="90"
                placeholder="Discount %"
                value={newProduct.discountPercentage}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, discountPercentage: e.target.value }))
                }
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Stock Quantity"
                value={newProduct.stockQuantity}
                onChange={(e) => setNewProduct((p) => ({ ...p, stockQuantity: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                required
                placeholder="Image URL"
                value={newProduct.image}
                onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))}
                className="sm:col-span-2 px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                required
                placeholder="Short Description"
                value={newProduct.shortDescription}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, shortDescription: e.target.value }))
                }
                className="sm:col-span-3 px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#C6A15B] text-[#111111] font-semibold text-sm cursor-pointer"
              >
                Save Product
              </button>
            </form>
          )}

          <div className="bg-white rounded-xl border border-[#111111]/10 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F7F3] text-xs uppercase text-[#202020]/70">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111111]/8">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="p-4 font-medium text-[#111111]">
                      <div>{p.name}</div>
                      <div className="text-xs text-[#202020]/60">{p.brand}</div>
                    </td>
                    <td className="p-4 text-xs">{p.category}</td>
                    <td className="p-4 font-semibold">{formatINR(p.discountPrice)}</td>
                    <td className="p-4">
                      <input
                        type="number"
                        min="0"
                        defaultValue={p.stockQuantity}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== p.stockQuantity) {
                            handleStockChange(p._id, e.target.value);
                          }
                        }}
                        className="w-20 px-2.5 py-1 rounded border border-[#111111]/15 bg-[#F8F7F3] text-xs font-semibold"
                      />
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleProductActive(p)}
                        className="px-3 py-1 rounded border border-[#111111]/15 text-xs font-medium hover:border-[#C6A15B] cursor-pointer"
                      >
                        {p.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAddCategory((prev) => !prev)}
              className="px-4 py-2.5 rounded-lg bg-[#111111] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C6A15B]" />
              <span>{showAddCategory ? 'Close Form' : 'Add Category'}</span>
            </button>
          </div>

          {showAddCategory && (
            <form
              onSubmit={handleCreateCategory}
              className="bg-white rounded-xl border border-[#111111]/10 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                required
                placeholder="Category Name"
                value={newCategory.name}
                onChange={(e) => setNewCategory((c) => ({ ...c, name: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                placeholder="Tagline"
                value={newCategory.tagline}
                onChange={(e) => setNewCategory((c) => ({ ...c, tagline: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                required
                placeholder="Image URL"
                value={newCategory.image}
                onChange={(e) => setNewCategory((c) => ({ ...c, image: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <input
                required
                placeholder="Description"
                value={newCategory.description}
                onChange={(e) => setNewCategory((c) => ({ ...c, description: e.target.value }))}
                className="px-3.5 py-2 rounded-lg bg-[#F8F7F3] border border-[#111111]/15 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-2 px-5 py-2.5 rounded-lg bg-[#C6A15B] text-[#111111] font-semibold text-sm cursor-pointer"
              >
                Save Category
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="bg-white rounded-xl border border-[#111111]/10 p-4 space-y-3"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-32 object-cover rounded-lg bg-[#F8F7F3]"
                />
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm text-[#111111]">{cat.name}</h3>
                    <p className="text-xs text-[#202020]/60">{cat.slug}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCategoryActive(cat)}
                    className="p-1.5 rounded border border-[#111111]/15 text-xs hover:border-[#C6A15B] cursor-pointer"
                    title={cat.isActive ? 'Deactivate' : 'Activate'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-lg bg-white border border-[#111111]/15 text-sm font-medium"
            >
              <option value="">All Order Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-xl border border-[#111111]/10 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8F7F3] text-xs uppercase text-[#202020]/70">
                <tr>
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111111]/8">
                {filteredOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="p-4 font-mono font-semibold text-xs">{o.orderNumber}</td>
                    <td className="p-4">
                      <div className="font-medium">{o.customerInfo?.fullName}</div>
                      <div className="text-xs text-[#202020]/60">{o.customerInfo?.email}</div>
                    </td>
                    <td className="p-4 font-semibold">{formatINR(o.totalAmount)}</td>
                    <td className="p-4 text-xs">{o.paymentStatus}</td>
                    <td className="p-4">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleOrderStatusChange(o.orderNumber, e.target.value)}
                        className="px-2.5 py-1.5 rounded border border-[#111111]/15 bg-[#F8F7F3] text-xs font-semibold"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-xl border border-[#111111]/10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F7F3] text-xs uppercase text-[#202020]/70">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111]/8">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4 text-xs">{c.email}</td>
                  <td className="p-4 text-xs">{c.phone}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        c.accountStatus === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {c.accountStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleCustomerStatusToggle(c)}
                      className="px-3 py-1 rounded border border-[#111111]/15 text-xs font-medium hover:border-[#C6A15B] cursor-pointer"
                    >
                      {c.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
