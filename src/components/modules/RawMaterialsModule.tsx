import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import { Leaf, Plus, Search, Truck } from 'lucide-react';
import { RawMaterial } from '../../types/index';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const RawMaterialsModule: React.FC = React.memo(() => {
  const { showToast } = useToast();
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRm, setSelectedRm] = useState<RawMaterial | null>(null);
  const [restockQty, setRestockQty] = useState<number>(0);

  const [formData, setFormData] = useState<Partial<RawMaterial>>({
    name: '',
    code: '',
    category: 'Spices & Seeds',
    unit: 'kg',
    currentStock: 100,
    minStockLevel: 30,
    unitCost: 150,
    supplierName: 'Spices India Traders',
  });

  const fetchRms = useCallback(() => {
    fetch('/api/raw-materials')
      .then((r) => r.json())
      .then((data) => setRawMaterials(data))
      .catch((e) => console.error(e));
  }, []);

  useEffect(() => {
    fetchRms();
  }, [fetchRms]);

  const handleCreate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/raw-materials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        lastRestocked: new Date().toISOString().slice(0, 10),
      }),
    });
    showToast('Raw Material item added', 'success');
    setIsModalOpen(false);
    fetchRms();
  }, [formData, showToast, fetchRms]);

  const handleRestock = useCallback(async () => {
    if (!selectedRm) return;
    const newStock = selectedRm.currentStock + restockQty;
    await fetch(`/api/raw-materials/${selectedRm.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentStock: newStock,
        status: newStock <= selectedRm.minStockLevel ? 'Low Stock' : 'Sufficient',
        lastRestocked: new Date().toISOString().slice(0, 10),
      }),
    });
    showToast(`Restocked ${selectedRm.name} by +${restockQty} ${selectedRm.unit}`, 'success');
    setSelectedRm(null);
    setRestockQty(0);
    fetchRms();
  }, [selectedRm, restockQty, showToast, fetchRms]);

  const filtered = useMemo(() => {
    const s = deferredSearch.toLowerCase();
    return rawMaterials.filter((rm) => rm.name.toLowerCase().includes(s) || rm.code.toLowerCase().includes(s));
  }, [rawMaterials, deferredSearch]);


  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Leaf className="w-7 h-7 text-amber-500" /> Raw Material Stock & Spices
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage Mangoes, Garlic, Guntur Chili Powder, Mustard Oil, Glass Jars & Packaging materials.</p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={rawMaterials} filename="Madhu_Pickle_Raw_Materials" />
          <button
            onClick={() => {
              setFormData({
                name: '',
                code: `RM-${Math.floor(100 + Math.random() * 900)}`,
                category: 'Spices & Seeds',
                unit: 'kg',
                currentStock: 100,
                minStockLevel: 30,
                unitCost: 180,
                supplierName: 'Vijayawada Fresh Produce Co.',
              });
              setIsModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Raw Material
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Raw Mango, Chili Powder, Oil, Glass Jars..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none focus:border-amber-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((rm) => (
          <div key={rm.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">{rm.code}</span>
                <Badge variant={rm.currentStock <= rm.minStockLevel ? 'danger' : 'success'}>
                  {rm.status}
                </Badge>
              </div>

              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{rm.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{rm.category} • Supplier: {rm.supplierName}</p>

              <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Quantity</span>
                  <span className="text-xl font-black text-slate-900 dark:text-slate-100">{rm.currentStock} {rm.unit}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Unit Price</span>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">₹{rm.unitCost}/{rm.unit}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedRm(rm);
                setRestockQty(50);
              }}
              className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Truck className="w-4 h-4" /> Record Restock Shipment
            </button>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Raw Material Item">
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Item Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              >
                <option value="Spices & Seeds">Spices & Seeds</option>
                <option value="Oils & Liquids">Oils & Liquids</option>
                <option value="Fresh Vegetables & Meat">Fresh Vegetables & Meat</option>
                <option value="Packaging & Containers">Packaging & Containers</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit of Measure</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              >
                <option value="kg">kg</option>
                <option value="Liters">Liters</option>
                <option value="Units">Units</option>
                <option value="Grams">Grams</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Current Stock</label>
              <input
                type="number"
                value={formData.currentStock}
                onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit Cost (₹)</label>
              <input
                type="number"
                value={formData.unitCost}
                onChange={(e) => setFormData({ ...formData, unitCost: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Save Item
            </button>
          </div>
        </form>
      </Modal>

      {/* Restock Modal */}
      <Modal isOpen={!!selectedRm} onClose={() => setSelectedRm(null)} title={`Restock ${selectedRm?.name}`}>
        <div className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            Current Stock: <strong>{selectedRm?.currentStock} {selectedRm?.unit}</strong>
          </p>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Quantity Received ({selectedRm?.unit})</label>
            <input
              type="number"
              value={restockQty}
              onChange={(e) => setRestockQty(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button onClick={() => setSelectedRm(null)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button onClick={handleRestock} className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Confirm Restock
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
});

RawMaterialsModule.displayName = 'RawMaterialsModule';

