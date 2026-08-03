import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import { Package, Plus, Search, Filter, Edit3, Trash2, Flame } from 'lucide-react';
import { Product } from '../../types/index';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const ProductsModule: React.FC = React.memo(() => {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [filterVeg, setFilterVeg] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    code: '',
    category: 'Vegetarian Pickles',
    jarSize: '500g',
    mrp: 250,
    wholesalePrice: 200,
    taxRate: 12,
    spiceLevel: 'Extra Spicy',
    stock: 100,
    minStockAlert: 30,
    shelfLifeDays: 365,
    description: '',
    isVeg: true,
  });

  const fetchProducts = useCallback(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleOpenAdd = useCallback(() => {
    setEditingProduct(null);
    setFormData({
      name: '',
      code: `MP-PCK-${Math.floor(100 + Math.random() * 900)}`,
      category: 'Vegetarian Pickles',
      jarSize: '500g',
      mrp: 260,
      wholesalePrice: 200,
      taxRate: 12,
      spiceLevel: 'Extra Spicy',
      stock: 100,
      minStockAlert: 30,
      shelfLifeDays: 365,
      description: 'Authentic traditional Andhra style pickle.',
      isVeg: true,
      ingredients: ['Raw Mango', 'Red Chili', 'Mustard Oil', 'Salt'],
    });
    setIsModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((p: Product) => {
    setEditingProduct(p);
    setFormData(p);
    setIsModalOpen(true);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      await fetch(`/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      showToast('Product updated successfully', 'success');
    } else {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      showToast('New Pickle product created', 'success');
    }
    setIsModalOpen(false);
    fetchProducts();
  }, [editingProduct, formData, fetchProducts, showToast]);

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm('Are you sure you want to remove this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    showToast('Product removed', 'warning');
    fetchProducts();
  }, [fetchProducts, showToast]);

  const filtered = useMemo(() => {
    const s = deferredSearch.toLowerCase();
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(s) || p.code.toLowerCase().includes(s);
      const matchesVeg = filterVeg === 'all' ? true : filterVeg === 'veg' ? p.isVeg : !p.isVeg;
      return matchesSearch && matchesVeg;
    });
  }, [products, deferredSearch, filterVeg]);


  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Package className="w-7 h-7 text-amber-500" /> Finished Pickle Catalog
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage SKUs, Jar sizes, Wholesale/MRP prices, spice levels, and stock thresholds.</p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={products} filename="Madhu_Pickle_Products_Catalog" />
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-colors shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU code or product name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-slate-100 outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterVeg}
            onChange={(e) => setFilterVeg(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="all">All Dietary Types</option>
            <option value="veg">Vegetarian Only (Green Dot)</option>
            <option value="nonveg">Non-Vegetarian Only (Red Dot)</option>
          </select>
        </div>
      </div>

      {/* Product Grid / Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Diet</th>
                <th className="p-3.5">Product Name & Code</th>
                <th className="p-3.5">Jar Size</th>
                <th className="p-3.5">Spice Level</th>
                <th className="p-3.5">Wholesale / MRP</th>
                <th className="p-3.5">Current Stock</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5">
                    <span
                      className={`inline-block w-3 h-3 rounded-full border-2 ${
                        p.isVeg ? 'bg-emerald-500 border-emerald-700' : 'bg-red-500 border-red-700'
                      }`}
                      title={p.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                    />
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{p.name}</div>
                    <div className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold">{p.code} • GST {p.taxRate}%</div>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-700 dark:text-slate-300">{p.jarSize}</td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-orange-600 dark:text-orange-400">
                      <Flame className="w-3.5 h-3.5" /> {p.spiceLevel}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900 dark:text-slate-100">₹{p.wholesalePrice} <span className="text-[10px] text-slate-400 font-normal">(Wholesale)</span></div>
                    <div className="text-[10px] text-slate-500">MRP: ₹{p.mrp}</div>
                  </td>
                  <td className="p-3.5">
                    <span className={`font-extrabold text-sm ${p.stock <= p.minStockAlert ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>
                      {p.stock} Jars
                    </span>
                    <div className="text-[10px] text-slate-400">Min Alert: {p.minStockAlert}</div>
                  </td>
                  <td className="p-3.5">
                    <Badge variant={p.stock === 0 ? 'danger' : p.stock <= p.minStockAlert ? 'warning' : 'success'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        title="Edit Product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 hover:bg-red-100"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? 'Edit Pickle Product' : 'Add New Pickle SKU'} maxWidth="lg">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Product Name</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none focus:border-amber-500"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SKU Code</label>
              <input
                type="text"
                value={formData.code || ''}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none focus:border-amber-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
              >
                <option value="Vegetarian Pickles">Vegetarian Pickles</option>
                <option value="Non-Veg Pickles">Non-Veg Pickles</option>
                <option value="Powders & Podi">Powders & Podi</option>
                <option value="Chutneys & Pastes">Chutneys & Pastes</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Jar Size</label>
              <select
                value={formData.jarSize}
                onChange={(e) => setFormData({ ...formData, jarSize: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
              >
                <option value="250g">250g</option>
                <option value="500g">500g</option>
                <option value="1kg">1kg</option>
                <option value="5kg Bulk">5kg Bulk</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Spice Level</label>
              <select
                value={formData.spiceLevel}
                onChange={(e) => setFormData({ ...formData, spiceLevel: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
              >
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Hot">Hot</option>
                <option value="Extra Spicy">Extra Spicy</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Wholesale Price (₹)</label>
              <input
                type="number"
                value={formData.wholesalePrice || 0}
                onChange={(e) => setFormData({ ...formData, wholesalePrice: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">MRP Price (₹)</label>
              <input
                type="number"
                value={formData.mrp || 0}
                onChange={(e) => setFormData({ ...formData, mrp: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Initial Stock (Jars)</label>
              <input
                type="number"
                value={formData.stock || 0}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Product Description</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isVeg"
              checked={formData.isVeg}
              onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })}
              className="rounded text-amber-500 focus:ring-amber-500"
            />
            <label htmlFor="isVeg" className="font-bold text-slate-700 dark:text-slate-300">
              Is Vegetarian Product
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 font-bold text-slate-950 shadow-xs">
              Save Product
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
});

ProductsModule.displayName = 'ProductsModule';

