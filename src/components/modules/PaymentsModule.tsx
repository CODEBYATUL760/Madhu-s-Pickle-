import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Search, Receipt } from 'lucide-react';
import { Payment, Invoice, CustomerDealer } from '../../types/index';
import { Modal } from '../common/Modal';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const PaymentsModule: React.FC = () => {
  const { showToast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [dealers, setDealers] = useState<CustomerDealer[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    invoiceId: '',
    dealerCustomerId: '',
    dealerCustomerName: '',
    amount: 5000,
    paymentMode: 'UPI' as any,
    referenceNumber: '',
    notes: 'Partial payment collection',
  });

  const fetchData = () => {
    Promise.all([
      fetch('/api/payments').then((r) => r.json()),
      fetch('/api/invoices').then((r) => r.json()),
      fetch('/api/dealers-customers').then((r) => r.json()),
    ])
      .then(([pData, iData, dData]) => {
        setPayments(pData);
        setInvoices(iData);
        setDealers(dData);
        if (dData.length > 0 && !formData.dealerCustomerId) {
          setFormData((prev) => ({
            ...prev,
            dealerCustomerId: dData[0].id,
            dealerCustomerName: dData[0].businessName || dData[0].name,
          }));
        }
      })
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        recordedBy: 'Priya Verma',
      }),
    });
    showToast('Payment collection receipt recorded', 'success');
    setIsModalOpen(false);
    fetchData();
  };

  const filtered = payments.filter((p) => p.receiptNumber.toLowerCase().includes(search.toLowerCase()) || p.dealerCustomerName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CreditCard className="w-7 h-7 text-amber-500" /> Payment Collection Receipts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Record dealer UPI, Bank Wire, and Cash payments against outstanding invoices.</p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={payments} filename="Madhu_Pickle_Payments_Collection" />
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Record Payment Receipt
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
            placeholder="Search Receipt # or Dealer..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Receipt #</th>
                <th className="p-3.5">Dealer / Client</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Mode</th>
                <th className="p-3.5">Reference #</th>
                <th className="p-3.5">Amount Collected</th>
                <th className="p-3.5">Recorded By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">{p.receiptNumber}</td>
                  <td className="p-3.5 font-extrabold text-slate-900 dark:text-slate-100">{p.dealerCustomerName}</td>
                  <td className="p-3.5 text-slate-500">{p.paymentDate}</td>
                  <td className="p-3.5 font-semibold text-slate-700 dark:text-slate-300">{p.paymentMode}</td>
                  <td className="p-3.5 font-mono text-slate-500">{p.referenceNumber || 'N/A'}</td>
                  <td className="p-3.5 font-black text-emerald-600 dark:text-emerald-400 text-sm">₹{p.amount.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 text-slate-500">{p.recordedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Payment Receipt">
        <form onSubmit={handleRecordPayment} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Dealer / Client</label>
            <select
              value={formData.dealerCustomerId}
              onChange={(e) => {
                const d = dealers.find((dl) => dl.id === e.target.value);
                setFormData({
                  ...formData,
                  dealerCustomerId: e.target.value,
                  dealerCustomerName: d ? d.businessName || d.name : '',
                });
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} {d.businessName ? `(${d.businessName})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Collected Amount (₹)</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-sm outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Payment Mode</label>
              <select
                value={formData.paymentMode}
                onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold outline-none"
              >
                <option value="UPI">UPI / PhonePe / GPay</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="Cash">Cash Handover</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reference UTR / Cheque #</label>
            <input
              type="text"
              value={formData.referenceNumber}
              onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
              placeholder="e.g. UPI/3201992812/HDFC"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Save Receipt
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
