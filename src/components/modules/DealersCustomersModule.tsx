import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Building2, Phone, Mail, MapPin } from 'lucide-react';
import { CustomerDealer } from '../../types/index';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const DealersCustomersModule: React.FC = () => {
  const { showToast } = useToast();
  const [dealers, setDealers] = useState<CustomerDealer[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState<Partial<CustomerDealer>>({
    type: 'Dealer',
    name: '',
    businessName: '',
    phone: '',
    email: '',
    gstin: '',
    address: '',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    creditLimit: 100000,
  });

  const fetchDealers = () => {
    fetch('/api/dealers-customers')
      .then((r) => r.json())
      .then((data) => setDealers(data))
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchDealers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/dealers-customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        currentBalance: 0,
        status: 'Active',
      }),
    });
    showToast('New Dealer / Client created', 'success');
    setIsModalOpen(false);
    fetchDealers();
  };

  const filtered = dealers.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()) || (d.businessName && d.businessName.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Users className="w-7 h-7 text-amber-500" /> B2B Dealers & Retail Clients
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage wholesale dealer network, credit limits, outstanding ledgers, GSTIN details, and contact points.</p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={dealers} filename="Madhu_Pickle_Dealers_Network" />
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add New Dealer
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
            placeholder="Search Dealer or Business name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((d) => (
          <div key={d.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                {d.type}
              </span>
              <Badge variant={d.currentBalance > d.creditLimit ? 'danger' : 'success'}>{d.status}</Badge>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{d.name}</h3>
              {d.businessName && <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-0.5">{d.businessName}</p>}
            </div>

            <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> {d.phone}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {d.city}, {d.state}
              </div>
              {d.gstin && <div className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">GSTIN: {d.gstin}</div>}
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Credit Limit</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">₹{d.creditLimit.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Current Balance</span>
                <span className="font-bold text-amber-500">₹{d.currentBalance.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register New B2B Dealer">
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Business / Firm Name</label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">GSTIN Number</label>
              <input
                type="text"
                value={formData.gstin}
                onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                placeholder="37AAAAA0000A1Z5"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Credit Limit (₹)</label>
              <input
                type="number"
                value={formData.creditLimit}
                onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Save Dealer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
