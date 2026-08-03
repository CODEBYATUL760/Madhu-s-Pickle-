import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import { Boxes, Search, Edit3 } from 'lucide-react';
import { Product } from '../../types/index';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';
import { ExportButton } from '../common/ExportButton';

export const InventoryModule: React.FC = React.memo(() => {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState('New Production Batch Added');

  const fetchInventory = useCallback(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => setProducts(data))
      .catch((e) => console.error(e));
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleAdjustStock = useCallback(async () => {
    if (!selectedProduct) return;
    const newStock = Math.max(0, selectedProduct.stock + adjustQty);
    await fetch(`/api/products/${selectedProduct.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: newStock }),
    });
    showToast(`Stock updated for ${selectedProduct.name}`, 'success');
    setSelectedProduct(null);
    setAdjustQty(0);
    fetchInventory();
  }, [selectedProduct, adjustQty, showToast, fetchInventory]);

  const filtered = useMemo(() => {
    const s = deferredSearch.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(s) || p.code.toLowerCase().includes(s));
  }, [products, deferredSearch]);


  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Boxes className="w-7 h-7 text-amber-500" /> Finished Goods Jar Inventory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Real-time tracking of cured jar stock, warehouse storage locations, and manual stock adjustments.</p>
        </div>

        <ExportButton data={products} filename="Madhu_Pickle_Finished_Inventory" />
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by SKU or Jar Pickle Name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none focus:border-amber-500"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">SKU Code</th>
                <th className="p-3.5">Pickle Product</th>
                <th className="p-3.5">Jar Size</th>
                <th className="p-3.5">Current Jar Stock</th>
                <th className="p-3.5">Min Alert Level</th>
                <th className="p-3.5">Stock Status</th>
                <th className="p-3.5 text-right">Quick Stock Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">{p.code}</td>
                  <td className="p-3.5 font-extrabold text-slate-900 dark:text-slate-100 text-sm">{p.name}</td>
                  <td className="p-3.5 font-semibold text-slate-700 dark:text-slate-300">{p.jarSize}</td>
                  <td className="p-3.5">
                    <span className="text-base font-black text-slate-900 dark:text-slate-100">{p.stock} Jars</span>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-500">{p.minStockAlert} Jars</td>
                  <td className="p-3.5">
                    <Badge variant={p.stock === 0 ? 'danger' : p.stock <= p.minStockAlert ? 'warning' : 'success'}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => {
                        setSelectedProduct(p);
                        setAdjustQty(0);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold text-xs transition-colors"
                    >
                      Adjust Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Modal */}
      <Modal isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} title={`Stock Adjustment for ${selectedProduct?.name}`}>
        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Current In-Stock Jars:</span>
            <span className="text-lg font-black text-amber-500">{selectedProduct?.stock} Jars</span>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Add (+) or Deduct (-) Quantity</label>
            <input
              type="number"
              value={adjustQty}
              onChange={(e) => setAdjustQty(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-slate-100 outline-none"
              placeholder="e.g. +50 or -10"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reason for Adjustment</label>
            <select
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold outline-none"
            >
              <option value="New Production Batch Added">New Production Batch Added</option>
              <option value="Damaged / Broken Glass Jar">Damaged / Broken Glass Jar</option>
              <option value="Sample / Tasting Distribution">Sample / Tasting Distribution</option>
              <option value="Physical Audit Count Correction">Physical Audit Count Correction</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button onClick={() => setSelectedProduct(null)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button onClick={handleAdjustStock} className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 font-bold text-slate-950">
              Apply Adjustment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
});

InventoryModule.displayName = 'InventoryModule';

