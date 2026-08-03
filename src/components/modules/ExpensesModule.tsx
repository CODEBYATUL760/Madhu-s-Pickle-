import React, { useState, useEffect } from 'react';
import { Receipt, Plus, Search, Filter } from 'lucide-react';
import { Expense } from '../../types/index';
import { Modal } from '../common/Modal';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const ExpensesModule: React.FC = () => {
  const { showToast } = useToast();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState<Partial<Expense>>({
    category: 'Freight & Transport',
    amount: 2500,
    vendorName: 'VRL Logistics',
    paymentMode: 'Cash',
    notes: 'Transport delivery for Hyderabad distributor',
    approvedBy: 'Suresh Kumar',
  });

  const fetchExpenses = () => {
    fetch('/api/expenses')
      .then((r) => r.json())
      .then((data) => setExpenses(data))
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    showToast('Operational Expense logged', 'success');
    setIsModalOpen(false);
    fetchExpenses();
  };

  const filtered = expenses.filter(
    (e) => e.expenseNumber.toLowerCase().includes(search.toLowerCase()) || (e.vendorName && e.vendorName.toLowerCase().includes(search.toLowerCase())) || e.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Receipt className="w-7 h-7 text-amber-500" /> Operational Expenses & Outflow
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Log freight transport, fuel, utility bills, raw material invoices, and staff wages.</p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={expenses} filename="Madhu_Pickle_Operational_Expenses" />
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Expense Log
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
            placeholder="Search Freight, Utility, Vendor Name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Expense #</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Vendor / Payee</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Mode</th>
                <th className="p-3.5">Amount (₹)</th>
                <th className="p-3.5">Approved By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">{e.expenseNumber}</td>
                  <td className="p-3.5 font-extrabold text-slate-900 dark:text-slate-100">{e.category}</td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-300 font-medium">{e.vendorName || 'N/A'}</td>
                  <td className="p-3.5 text-slate-500">{e.expenseDate}</td>
                  <td className="p-3.5 font-semibold text-slate-700 dark:text-slate-300">{e.paymentMode}</td>
                  <td className="p-3.5 font-black text-red-600 dark:text-red-400 text-sm">₹{e.amount.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 text-slate-500">{e.approvedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Operational Expense">
        <form onSubmit={handleAddExpense} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expense Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
            >
              <option value="Raw Material Purchase">Raw Material Purchase</option>
              <option value="Freight & Transport">Freight & Transport</option>
              <option value="Fuel & Utility">Fuel & Utility</option>
              <option value="Salaries & Wages">Salaries & Wages</option>
              <option value="Packaging Supplies">Packaging Supplies</option>
              <option value="Machinery & Maintenance">Machinery & Maintenance</option>
              <option value="Office & Admin">Office & Admin</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Amount (₹)</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-sm outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Vendor / Recipient</label>
              <input
                type="text"
                value={formData.vendorName}
                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Notes / Voucher Details</label>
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
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
