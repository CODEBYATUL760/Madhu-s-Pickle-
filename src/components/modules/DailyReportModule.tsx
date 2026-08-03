import React, { useState, useEffect } from 'react';
import { ClipboardList, Plus, Sparkles, Image, FileText, CheckCircle2, History } from 'lucide-react';
import { DailyReport } from '../../types/index';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';
import { ExportButton } from '../common/ExportButton';

export const DailyReportModule: React.FC = () => {
  const { user, role } = useAuth();
  const { showToast } = useToast();
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState<Partial<DailyReport>>({
    reportDate: new Date().toISOString().slice(0, 10),
    todaysOrdersCount: 2,
    todaysRevenue: 28500,
    todaysExpenses: 3500,
    todaysCollections: 15000,
    pendingPaymentsCount: 3,
    duePaymentsTotal: 42000,
    deliveriesCompleted: 2,
    productionCompletedKg: 150,
    stockAddedJars: 250,
    stockRemovedJars: 80,
    lowStockItemsCount: 2,
    problemsFaced: 'Guntur Red Chili Powder truck delayed by 2 hours due to rain.',
    solutionsApplied: 'Organized internal jar packaging prep in advance.',
    importantNotes: 'Sri Krishna Foods confirmed 500g Avakaya bulk order for next week.',
    tomorrowsPlan: 'Complete 100kg Garlic Pickle batch curing check and Jar labelling.',
    attachments: [
      'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=400&q=80',
    ],
    businessSummary: '',
  });

  const fetchReports = () => {
    fetch('/api/daily-reports')
      .then((r) => r.json())
      .then((data) => setReports(data))
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAi(true);

    const res = await fetch('/api/daily-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        submittedBy: user?.name || 'User',
        userRole: role,
      }),
    });

    setLoadingAi(false);
    showToast('Daily Report recorded and AI summary generated', 'success');
    setIsFormOpen(false);
    fetchReports();
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ClipboardList className="w-7 h-7 text-amber-500" /> Daily Operational Report Module
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Mandatory daily log recording orders, sales revenue, collections, expenses, production output, challenges faced, and tomorrows plan.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={reports} filename="Madhu_Pickle_Daily_Reports" />
          <button
            onClick={() => setIsFormOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Submit Today's Report
          </button>
        </div>
      </div>

      {/* History of Submitted Reports */}
      <div className="space-y-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <History className="w-4 h-4" /> Submitted Daily Reports Stream
        </h2>

        {reports.map((rep) => (
          <div key={rep.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="text-base font-black text-slate-900 dark:text-slate-100">Date: {rep.reportDate}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                  By {rep.submittedBy} ({rep.userRole})
                </span>
              </div>
              <span className="text-xs text-slate-400">Logged: {new Date(rep.createdAt).toLocaleTimeString()}</span>
            </div>

            {/* AI Executive Summary Badge */}
            {rep.businessSummary && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-600 dark:text-amber-400 block mb-0.5">AI Business Executive Summary</span>
                  <p>{rep.businessSummary}</p>
                </div>
              </div>
            )}

            {/* Grid Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Orders</span>
                <span className="font-black text-slate-900 dark:text-slate-100">{rep.todaysOrdersCount} Orders</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Sales Revenue</span>
                <span className="font-black text-emerald-600 dark:text-emerald-400">₹{rep.todaysRevenue.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Collections</span>
                <span className="font-black text-blue-600 dark:text-blue-400">₹{rep.todaysCollections.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Expenses</span>
                <span className="font-black text-red-500">₹{rep.todaysExpenses.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Production Yield</span>
                <span className="font-black text-amber-500">{rep.productionCompletedKg} kg</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Stock Added</span>
                <span className="font-black text-slate-900 dark:text-slate-100">+{rep.stockAddedJars} Jars</span>
              </div>
            </div>

            {/* Notes & Tomorrows Plan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">Problems Faced & Solutions</span>
                <p className="text-slate-600 dark:text-slate-400">{rep.problemsFaced || 'No operational issues recorded.'}</p>
                <p className="text-emerald-600 dark:text-emerald-400 font-medium">{rep.solutionsApplied}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1">
                <span className="font-bold text-amber-600 dark:text-amber-400 block">Tomorrow's Action Plan</span>
                <p className="text-slate-600 dark:text-slate-400">{rep.tomorrowsPlan}</p>
              </div>
            </div>

            {/* Photo Attachments */}
            {rep.attachments && rep.attachments.length > 0 && (
              <div className="pt-2 flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Attachments:</span>
                {rep.attachments.map((img, i) => (
                  <img key={i} src={img} alt="Report Attachment" className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Modal */}
      <Modal isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} title="Submit Today's Operational Daily Report" maxWidth="4xl">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Today's Orders Count</label>
              <input
                type="number"
                value={formData.todaysOrdersCount}
                onChange={(e) => setFormData({ ...formData, todaysOrdersCount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sales Revenue (₹)</label>
              <input
                type="number"
                value={formData.todaysRevenue}
                onChange={(e) => setFormData({ ...formData, todaysRevenue: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expenses (₹)</label>
              <input
                type="number"
                value={formData.todaysExpenses}
                onChange={(e) => setFormData({ ...formData, todaysExpenses: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Collections (₹)</label>
              <input
                type="number"
                value={formData.todaysCollections}
                onChange={(e) => setFormData({ ...formData, todaysCollections: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Production (kg)</label>
              <input
                type="number"
                value={formData.productionCompletedKg}
                onChange={(e) => setFormData({ ...formData, productionCompletedKg: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Stock Added (Jars)</label>
              <input
                type="number"
                value={formData.stockAddedJars}
                onChange={(e) => setFormData({ ...formData, stockAddedJars: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Stock Removed (Jars)</label>
              <input
                type="number"
                value={formData.stockRemovedJars}
                onChange={(e) => setFormData({ ...formData, stockRemovedJars: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Deliveries Done</label>
              <input
                type="number"
                value={formData.deliveriesCompleted}
                onChange={(e) => setFormData({ ...formData, deliveriesCompleted: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Problems Faced Today</label>
            <textarea
              value={formData.problemsFaced}
              onChange={(e) => setFormData({ ...formData, problemsFaced: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Solutions Applied</label>
            <textarea
              value={formData.solutionsApplied}
              onChange={(e) => setFormData({ ...formData, solutionsApplied: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tomorrow's Action Plan</label>
            <textarea
              value={formData.tomorrowsPlan}
              onChange={(e) => setFormData({ ...formData, tomorrowsPlan: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={loadingAi} className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{loadingAi ? 'Synthesizing Report...' : 'Submit & Generate AI Summary'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
