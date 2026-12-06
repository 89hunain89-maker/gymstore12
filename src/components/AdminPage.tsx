import { useEffect, useState, type FormEvent } from 'react';
import { Archive, Edit3, Lock, LogOut, Plus, RotateCcw } from 'lucide-react';
import type { Category, Order, OrderStatus, Product } from '../types.ts';
import { formatPKR } from '../utils/format.ts';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Dispatched',
  'Delivered',
  'Cancelled',
  'Refunded',
];

interface AdminPageProps {
  categories: Category[];
  onCatalogUpdated: () => Promise<void>;
}

export function AdminPage({ categories, onCatalogUpdated }: AdminPageProps) {
  // Admin auth token held strictly in React state memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [needsClaim, setNeedsClaim] = useState<boolean | null>(null);
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusMessage, setStatusMessage] = useState('');

  // Add / Edit Product modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [formName, setFormName] = useState('');
  const [formCategoryId, setFormCategoryId] = useState(categories[0]?.category_id || '');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formWeight, setFormWeight] = useState('15');
  const [formFreight, setFormFreight] = useState<'standard' | 'heavy'>('standard');
  const [formImage, setFormImage] = useState('/src/assets/images/equip_benches_racks_1796562542663.jpg');
  const [formDescription, setFormDescription] = useState('');

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((data) => {
        setNeedsClaim(Boolean(data.needsClaim));
      })
      .catch(() => setNeedsClaim(false));
  }, []);

  const loadAdminData = async (activeToken: string) => {
    const headers = { Authorization: `Bearer ${activeToken}` };
    const [catRes, ordRes] = await Promise.all([
      fetch('/api/catalog?includeArchived=true', { headers }),
      fetch('/api/admin/orders', { headers }),
    ]);
    if (catRes.ok) {
      const catData = await catRes.json();
      setAdminProducts(catData.products || []);
    }
    if (ordRes.ok) {
      const ordData = await ordRes.json();
      setOrders(ordData.orders || []);
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = needsClaim ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setNeedsClaim(false);
      setAuthPassword('');
      await loadAdminData(data.token);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken('');
    setOrders([]);
    setAdminProducts([]);
  };

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setShowNewProductForm(false);
    setFormName(p.name);
    setFormCategoryId(p.category_id);
    setFormPrice(String(p.price_pkr));
    setFormStock(String(p.stock_quantity));
    setFormSku(p.SKU);
    setFormWeight(String(p.weight_kg));
    setFormFreight(p.freight_class);
    setFormImage(p.images[0] || '');
    setFormDescription(p.description);
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setShowNewProductForm(true);
    setFormName('');
    setFormCategoryId(categories[0]?.category_id || '');
    setFormPrice('');
    setFormStock('10');
    setFormSku('');
    setFormWeight('15');
    setFormFreight('standard');
    setFormImage('/src/assets/images/equip_benches_racks_1796562542663.jpg');
    setFormDescription('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    if (editingProduct) {
      const res = await fetch(`/api/admin/products/${editingProduct.product_id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          name: formName,
          category_id: formCategoryId,
          price_pkr: Number(formPrice),
          stock_quantity: Number(formStock),
          image_url: formImage,
          description: formDescription,
        }),
      });
      if (res.ok) {
        setEditingProduct(null);
        setStatusMessage('Product updated successfully.');
        await loadAdminData(token);
        await onCatalogUpdated();
      }
    } else {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: formName,
          category_id: formCategoryId,
          price_pkr: Number(formPrice),
          stock_quantity: Number(formStock),
          SKU: formSku,
          weight_kg: Number(formWeight),
          freight_class: formFreight,
          image_url: formImage,
          description: formDescription,
        }),
      });
      if (res.ok) {
        setShowNewProductForm(false);
        setStatusMessage('New product added to catalogue.');
        await loadAdminData(token);
        await onCatalogUpdated();
      }
    }
  };

  const handleToggleArchive = async (p: Product) => {
    const nextStatus = p.active_status === 'active' ? 'archived' : 'active';
    const res = await fetch(`/api/admin/products/${p.product_id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ active_status: nextStatus }),
    });
    if (res.ok) {
      await loadAdminData(token);
      await onCatalogUpdated();
    }
  };

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        category_name: newCategoryName.trim(),
        description: `${newCategoryName.trim()} gym equipment collection.`,
      }),
    });
    if (res.ok) {
      setNewCategoryName('');
      setStatusMessage('Category created.');
      await onCatalogUpdated();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, orderStatus: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ order_status: orderStatus }),
    });
    if (res.ok) {
      setStatusMessage(`Order updated to ${orderStatus}.`);
      await loadAdminData(token);
    }
  };

  if (!token) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="p-7 rounded-2xl bg-[#1A2230] border border-white/10 space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#10141C] text-[#D7FF3F]">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#F4F6F8]">
                {needsClaim ? 'Set Up Admin Password' : 'Admin Portal Sign In'}
              </h1>
              <p className="text-xs text-[#A5AFBD]">
                {needsClaim
                  ? 'First-run setup: claim an admin password (min 8 characters).'
                  : 'Enter your store admin passcode to manage products and orders.'}
              </p>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-pw" className="block text-xs text-[#A5AFBD] mb-1.5">
                {needsClaim ? 'Create Admin Password' : 'Admin Passcode'}
              </label>
              <input
                id="admin-pw"
                type="password"
                required
                minLength={needsClaim ? 8 : 1}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading || needsClaim === null}
              className="w-full h-11 rounded-xl bg-[#D7FF3F] text-[#10141C] text-sm font-bold hover:bg-[#e5ff78] transition-colors"
            >
              {authLoading
                ? 'Verifying...'
                : needsClaim
                  ? 'Claim Admin Access'
                  : 'Sign In to Admin'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F4F6F8]">
            NeonFit Admin Console
          </h1>
          <p className="mt-1 text-sm text-[#A5AFBD]">
            Manage gym catalogue inventory, PKR pricing, categories, and Pakistan orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#1A2230] border border-white/8">
            <button
              type="button"
              onClick={() => setTab('products')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                tab === 'products'
                  ? 'bg-[#D7FF3F] text-[#10141C]'
                  : 'text-[#A5AFBD] hover:text-[#F4F6F8]'
              }`}
            >
              Products ({adminProducts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                tab === 'orders'
                  ? 'bg-[#D7FF3F] text-[#10141C]'
                  : 'text-[#A5AFBD] hover:text-[#F4F6F8]'
              }`}
            >
              Orders ({orders.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A2230] border border-white/10 text-xs text-[#A5AFBD] hover:text-[#F4F6F8]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-[#1A2230] border border-[#27E0D0]/35 text-xs text-[#27E0D0]">
          {statusMessage}
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D7FF3F] text-[#10141C] text-xs font-bold hover:bg-[#e5ff78] w-fit"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Equipment Product</span>
            </button>

            <form onSubmit={handleAddCategory} className="flex items-center gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name..."
                className="h-9 px-3 rounded-lg bg-[#1A2230] border border-white/12 text-xs text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#1A2230] border border-white/12 text-xs font-medium text-[#27E0D0] hover:border-[#27E0D0]"
              >
                Add Category
              </button>
            </form>
          </div>

          {(showNewProductForm || editingProduct) && (
            <form
              onSubmit={handleSaveProduct}
              className="p-6 rounded-2xl bg-[#1A2230] border border-[#27E0D0]/30 space-y-4"
            >
              <h2 className="text-base font-semibold text-[#F4F6F8]">
                {editingProduct ? `Edit: ${editingProduct.name}` : 'Create New Product'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">Category *</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8]"
                  >
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.category_id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">Price (PKR) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">Stock Quantity *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">SKU</label>
                  <input
                    type="text"
                    disabled={Boolean(editingProduct)}
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="NF-NEW-019"
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm font-mono-tabular text-[#F4F6F8] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">Freight Class</label>
                  <select
                    disabled={Boolean(editingProduct)}
                    value={formFreight}
                    onChange={(e) => setFormFreight(e.target.value as 'standard' | 'heavy')}
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8] disabled:opacity-50"
                  >
                    <option value="standard">Standard Courier</option>
                    <option value="heavy">Heavy Equipment Freight</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#A5AFBD] mb-1">Image URL</label>
                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#A5AFBD] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full p-3 rounded-lg bg-[#10141C] border border-white/12 text-sm text-[#F4F6F8]"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="px-5 h-10 rounded-lg bg-[#D7FF3F] text-[#10141C] text-xs font-bold"
                >
                  Save Product
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setShowNewProductForm(false);
                  }}
                  className="px-4 h-10 rounded-lg bg-[#10141C] text-xs text-[#A5AFBD]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#1A2230]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#151B26] text-xs text-[#A5AFBD]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price (PKR)</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {adminProducts.map((p) => (
                  <tr key={p.product_id} className="hover:bg-[#151B26]/60">
                    <td className="px-4 py-3 font-mono-tabular text-xs text-[#A5AFBD]">{p.SKU}</td>
                    <td className="px-4 py-3 font-medium text-[#F4F6F8]">{p.name}</td>
                    <td className="px-4 py-3 font-mono-tabular text-[#D7FF3F]">
                      {formatPKR(p.price_pkr)}
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-[#F4F6F8]">
                      {p.stock_quantity}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-[#A5AFBD]">
                      {p.active_status}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#10141C] text-xs text-[#27E0D0] hover:text-[#D7FF3F]"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleArchive(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#10141C] text-xs text-[#A5AFBD] hover:text-[#F4F6F8]"
                      >
                        {p.active_status === 'active' ? (
                          <>
                            <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Archive</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Restore</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#1A2230]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#151B26] text-xs text-[#A5AFBD]">
              <tr>
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">City / Province</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {orders.map((ord) => (
                <tr key={ord.order_id} className="hover:bg-[#151B26]/60">
                  <td className="px-4 py-3 font-mono-tabular text-xs text-[#27E0D0]">
                    {ord.order_reference}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#F4F6F8]">{ord.customer.full_name}</div>
                    <div className="text-xs text-[#A5AFBD] font-mono-tabular">
                      {ord.customer.mobile}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#A5AFBD]">
                    {ord.address.city}, {ord.address.province}
                  </td>
                  <td className="px-4 py-3 font-mono-tabular text-[#D7FF3F]">
                    {formatPKR(ord.total)}
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-[#F4F6F8]">
                    {ord.payment_method} · {ord.payment.payment_status}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={ord.order_status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(ord.order_id, e.target.value as OrderStatus)
                      }
                      aria-label={`Order status for ${ord.order_reference}`}
                      className="h-9 px-2.5 rounded-lg bg-[#10141C] border border-white/12 text-xs text-[#F4F6F8] focus:outline-none focus:border-[#27E0D0]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
