import React, { useState, useEffect } from 'react';
import { Factory, Plus, Clock, CheckCircle2, AlertCircle, Eye } from 'lucide-react';
import { ProductionBatch, Product } from '../../types/index';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { useToast } from '../../context/ToastContext';
import { ExportButton } from '../common/ExportButton';

export const ManufacturingModule: React.FC = () => {
  const { showToast } = useToast();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState<Partial<ProductionBatch>>({
    productId: '',
    targetQuantityJars: 200,
    jarSize: '500g',
    status: 'Scheduled',
    supervisorName: 'Koteswara Rao',
    notes: 'Standard recipe mix.',
  });

  const fetchData = () => {
    Promise.all([fetch('/api/manufacturing/batches').then((r) => r.json()), fetch('/api/products').then((r) => r.json())])
      .then(([bData, pData]) => {
        setBatches(bData);
        setProducts(pData);
        if (pData.length > 0 && !formData.productId) {
          setFormData((prev) => ({ ...prev, productId: pData[0].id }));
        }
      })
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const prd = products.find((p) => p.id === formData.productId);
    await fetch('/api/manufacturing/batches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        productName: prd?.name || 'Avakaya Pickle',
        startDate: new Date().toISOString().slice(0, 10),
        expectedCompletionDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        producedYieldJars: formData.targetQuantityJars,
        qualityCheckStatus: 'Pending',
      }),
    });
    showToast('New Production Batch started', 'success');
    setIsModalOpen(false);
    fetchData();
  };

  const handleUpdateStatus = async (batchId: string, newStatus: any) => {
    await fetch(`/api/manufacturing/batches/${batchId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: newStatus,
        actualCompletionDate: newStatus === 'Completed' ? new Date().toISOString().slice(0, 10) : undefined,
        qualityCheckStatus: newStatus === 'Completed' ? 'Passed' : 'Pending',
      }),
    });
    showToast(`Batch status updated to ${newStatus}`, 'success');
    fetchData();
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Factory className="w-7 h-7 text-amber-500" /> Pickle Production & Curing Batches
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track batch mixing, oil maturation, fermentation curing drums, yield %, and quality control passes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={batches} filename="Madhu_Pickle_Manufacturing_Batches" />
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Start New Batch
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Batch Code</th>
                <th className="p-3.5">Product Name</th>
                <th className="p-3.5">Target Yield</th>
                <th className="p-3.5">Supervisor</th>
                <th className="p-3.5">Start Date</th>
                <th className="p-3.5">Curing Status</th>
                <th className="p-3.5">Quality QC</th>
                <th className="p-3.5 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {batches.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">{b.batchNumber}</td>
                  <td className="p-3.5 font-extrabold text-slate-900 dark:text-slate-100">{b.productName}</td>
                  <td className="p-3.5 font-bold">{b.targetQuantityJars} Jars ({b.jarSize})</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-300 font-medium">{b.supervisorName}</td>
                  <td className="p-3.5 text-slate-500">{b.startDate}</td>
                  <td className="p-3.5">
                    <Badge variant={b.status === 'Completed' ? 'success' : b.status === 'Curing / Fermenting' ? 'amber' : 'info'}>
                      {b.status}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <Badge variant={b.qualityCheckStatus === 'Passed' ? 'success' : 'warning'}>
                      QC: {b.qualityCheckStatus}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    {b.status !== 'Completed' && (
                      <select
                        value={b.status}
                        onChange={(e) => handleUpdateStatus(b.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs outline-none"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Raw Material Prepped">Raw Material Prepped</option>
                        <option value="Mixing & Cooking">Mixing & Cooking</option>
                        <option value="Curing / Fermenting">Curing / Fermenting</option>
                        <option value="Packaging">Packaging</option>
                        <option value="Completed">Completed & Stocked</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Start Batch Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Start Production Batch">
        <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Pickle Product</label>
            <select
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.jarSize})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Yield (Jars)</label>
              <input
                type="number"
                value={formData.targetQuantityJars}
                onChange={(e) => setFormData({ ...formData, targetQuantityJars: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Supervisor</label>
              <input
                type="text"
                value={formData.supervisorName}
                onChange={(e) => setFormData({ ...formData, supervisorName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Batch Batch Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Start Batch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
