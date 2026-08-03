import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Boxes,
  Factory,
  CreditCard,
  Sparkles,
  AlertTriangle,
  ArrowUpRight,
  RefreshCw,
  Plus,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';

interface DashboardModuleProps {
  onNavigateModule?: (module: string) => void;
  onNavigate?: (module: string) => void;
}

const revenueData = [
  { month: 'Apr', Sales: 240000, Expenses: 110000 },
  { month: 'May', Sales: 310000, Expenses: 140000 },
  { month: 'Jun', Sales: 290000, Expenses: 125000 },
  { month: 'Jul', Sales: 380000, Expenses: 160000 },
  { month: 'Aug', Sales: 420000, Expenses: 175000 },
];

const categoryData = [
  { name: 'Veg Pickles', value: 55, color: '#f59e0b' },
  { name: 'Non-Veg Pickles', value: 25, color: '#ef4444' },
  { name: 'Powders & Podi', value: 12, color: '#10b981' },
  { name: 'Chutneys', value: 8, color: '#6366f1' },
];

export const DashboardModule: React.FC<DashboardModuleProps> = React.memo(({ onNavigateModule, onNavigate }) => {
  const { role } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);

  const handleNav = useCallback((mod: string) => {
    if (onNavigateModule) onNavigateModule(mod);
    if (onNavigate) onNavigate(mod);
  }, [onNavigateModule, onNavigate]);

  const fetchDashboardData = useCallback(() => {
    setLoading(true);
    fetch('/api/dashboard/summary')
      .then((r) => r.json())
      .then((data) => {
        setSummary(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const getAiInsight = useCallback((topic: string) => {
    setAiLoading(true);
    fetch('/api/ai/insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic }),
    })
      .then((r) => r.json())
      .then((res) => {
        setAiInsight(res.insight);
        setAiLoading(false);
      })
      .catch(() => {
        setAiInsight('Stock replenishment for Garlic and Red Chili Powder is advised before weekend bulk orders.');
        setAiLoading(false);
      });
  }, []);


  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/4" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner & Quick Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 p-6 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
            <span>Role Evaluation View: {role}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Madhu's Pickle Command Center</h1>
          <p className="text-slate-300 text-xs mt-1">Real-time inventory, batch production status, GST sales revenue, and daily reporting summary.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleNav('daily-report')}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Daily Report</span>
          </button>
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sales Revenue</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">₹{(summary?.totalRevenue || 0).toLocaleString('en-IN')}</span>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +14.2% from last month
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Batches</span>
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <Factory className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{summary?.activeBatchesCount || 0} Batches</span>
            <p className="text-xs text-slate-500 mt-1">Avakaya & Chicken pickle in curing drums</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Low Stock Warnings</span>
            <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
              {(summary?.lowStockProductsCount || 0) + (summary?.lowRawMaterialsCount || 0)} Items
            </span>
            <p className="text-xs text-red-500 font-semibold mt-1">Garlic & Red Chili Powder low</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Collections</span>
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">₹{(summary?.totalPendingPayments || 0).toLocaleString('en-IN')}</span>
            <p className="text-xs text-slate-500 mt-1">Dealer credit ledgers pending</p>
          </div>
        </div>
      </div>

      {/* Gemini AI Smart Advisor Panel */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 dark:border-amber-500/20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Gemini AI Pickle Business Advisor</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Generates real-time procurement, production yield, and cashflow recommendations</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => getAiInsight('raw-material-forecast')}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors"
            >
              {aiLoading ? 'Analyzing...' : 'Raw Material Forecast'}
            </button>
            <button
              onClick={() => getAiInsight('production-optimization')}
              className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-slate-100 text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              Production Advice
            </button>
          </div>
        </div>

        {aiInsight && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/20 text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed shadow-xs animate-in fade-in">
            {aiInsight}
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales vs Expenses Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Monthly Revenue vs Expenses (₹)</h3>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">2026 Fiscal Year</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(val: any) => [`₹${val.toLocaleString('en-IN')}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                />
                <Bar dataKey="Sales" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expenses" fill="#64748b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share Pie Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Sales by Pickle Category</h3>
          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {categoryData.map((cat, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <span className="truncate text-slate-600 dark:text-slate-400">{cat.name} ({cat.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Audit Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Recent Sales Orders</h3>
            <button onClick={() => handleNav('orders')} className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline">
              View All Orders →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-2.5">Order #</th>
                  <th className="p-2.5">Dealer / Client</th>
                  <th className="p-2.5">Amount</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {summary?.recentOrders?.map((ord: any) => (
                  <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-2.5 font-bold text-amber-600 dark:text-amber-400">{ord.orderNumber}</td>
                    <td className="p-2.5 font-medium text-slate-900 dark:text-slate-100">{ord.dealerCustomerName}</td>
                    <td className="p-2.5 font-semibold">₹{ord.grandTotal.toLocaleString('en-IN')}</td>
                    <td className="p-2.5">
                      <Badge
                        variant={
                          ord.orderStatus === 'Delivered'
                            ? 'success'
                            : ord.orderStatus === 'Confirmed'
                            ? 'info'
                            : 'warning'
                        }
                      >
                        {ord.orderStatus}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Activity Stream */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Live Audit Activity Stream</h3>
            <button onClick={() => handleNav('audit-logs')} className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline">
              Full Logs →
            </button>
          </div>

          <div className="space-y-3">
            {summary?.recentLogs?.map((log: any) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-start gap-3 text-xs">
                <div className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold shrink-0">
                  {log.userRole?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{log.userName}</span>
                    <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5 truncate">{log.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

DashboardModule.displayName = 'DashboardModule';

