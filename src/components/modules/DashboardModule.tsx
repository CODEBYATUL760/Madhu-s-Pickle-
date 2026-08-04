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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-[#5C1212] via-[#8B1E1E] to-[#A32626] p-6 md:p-8 rounded-2xl text-[#FFFDF9] shadow-brand-lg border border-[#D97706]/30 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-[#D97706] text-xs font-bold uppercase tracking-wider mb-2 font-serif">
            <span className="px-2.5 py-0.5 rounded-full bg-[#D97706]/20 border border-[#D97706]/40">Role View: {role}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold tracking-tight text-[#FFFDF9]">
            Madhu's Pickles Command Center
          </h1>
          <p className="text-[#F7EDDC]/80 text-xs md:text-sm mt-1 max-w-2xl">
            Real-time traditional batch curing status, cold-pressed mustard oil inventory, GST sales ledger, and distributor network analytics.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <button
            onClick={() => handleNav('daily-report')}
            className="px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs transition-all shadow-md flex items-center gap-2 border border-[#FFFDF9]/20"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Daily Report</span>
          </button>
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl bg-[#3A0C0C] hover:bg-[#2B1B12] text-[#F7EDDC] transition-colors border border-[#D97706]/30"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4 text-[#D97706]" />
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8B1E1E] font-serif uppercase tracking-wider">Total Sales Revenue</span>
            <div className="p-2.5 rounded-xl bg-[#8B1E1E]/10 text-[#8B1E1E]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-serif font-bold text-[#2B1B12]">₹{(summary?.totalRevenue || 0).toLocaleString('en-IN')}</span>
            <div className="flex items-center gap-1.5 text-xs text-[#556B2F] font-semibold mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +14.2% from last month
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8B1E1E] font-serif uppercase tracking-wider">Active Batches Curing</span>
            <div className="p-2.5 rounded-xl bg-[#D97706]/10 text-[#B45309]">
              <Factory className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-serif font-bold text-[#2B1B12]">{summary?.activeBatchesCount || 0} Batches</span>
            <p className="text-xs text-[#2B1B12]/70 mt-1">Avakaya & Boneless Chicken in Curing Drums</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8B1E1E] font-serif uppercase tracking-wider">Raw Material Alerts</span>
            <div className="p-2.5 rounded-xl bg-[#8B1E1E]/10 text-[#8B1E1E]">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-serif font-bold text-[#8B1E1E]">
              {(summary?.lowStockProductsCount || 0) + (summary?.lowRawMaterialsCount || 0)} Items
            </span>
            <p className="text-xs text-[#8B1E1E] font-medium mt-1">Garlic & Red Chili Powder threshold reached</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8B1E1E] font-serif uppercase tracking-wider">Pending Ledger Collections</span>
            <div className="p-2.5 rounded-xl bg-[#556B2F]/10 text-[#556B2F]">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-serif font-bold text-[#2B1B12]">₹{(summary?.totalPendingPayments || 0).toLocaleString('en-IN')}</span>
            <p className="text-xs text-[#2B1B12]/70 mt-1">Dealer credit invoices pending</p>
          </div>
        </div>
      </div>

      {/* Heritage Pickle Range Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif font-bold text-[#8B1E1E]">Heritage Craft Range & Top Sellers</h2>
            <p className="text-xs text-[#2B1B12]/70">Signature pickles hand-curated with Guntur chilies & wood-pressed mustard oil</p>
          </div>
          <button onClick={() => handleNav('products')} className="text-xs font-bold text-[#8B1E1E] hover:underline font-serif">
            View All Products →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand hover:border-[#D97706] transition-colors flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#F7EDDC] flex items-center justify-center text-2xl shrink-0 border border-[#E8D7C3]">
              🥭
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-serif font-bold text-[#8B1E1E] truncate block">Cut Raw Mango Avakaya</span>
              <span className="text-[11px] text-[#2B1B12]/70 block font-medium">500g Jar • ₹280</span>
              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#556B2F]/15 text-[#556B2F]">Veg • High Demand</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand hover:border-[#D97706] transition-colors flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#F7EDDC] flex items-center justify-center text-2xl shrink-0 border border-[#E8D7C3]">
              🍋
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-serif font-bold text-[#8B1E1E] truncate block">Spiced Lemon Pickle</span>
              <span className="text-[11px] text-[#2B1B12]/70 block font-medium">500g Jar • ₹240</span>
              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#556B2F]/15 text-[#556B2F]">Veg • Sun Cured</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand hover:border-[#D97706] transition-colors flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#F7EDDC] flex items-center justify-center text-2xl shrink-0 border border-[#E8D7C3]">
              🍗
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-serif font-bold text-[#8B1E1E] truncate block">Andhra Gongura Chicken</span>
              <span className="text-[11px] text-[#2B1B12]/70 block font-medium">250g Jar • ₹420</span>
              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#8B1E1E]/15 text-[#8B1E1E]">Non-Veg • Signature</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand hover:border-[#D97706] transition-colors flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#F7EDDC] flex items-center justify-center text-2xl shrink-0 border border-[#E8D7C3]">
              🧄
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-serif font-bold text-[#8B1E1E] truncate block">Garlic Gingelly Pickle</span>
              <span className="text-[11px] text-[#2B1B12]/70 block font-medium">300g Jar • ₹310</span>
              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#D97706]/15 text-[#B45309]">Veg • Medicinal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Gemini AI Smart Advisor Panel */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#F7EDDC] via-[#FFF8EE] to-[#FFFDF9] border border-[#D97706]/40 space-y-4 shadow-brand">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#8B1E1E] text-[#FFFDF9]">
              <Sparkles className="w-5 h-5 text-[#D97706]" />
            </div>
            <div>
              <h3 className="text-sm font-serif font-bold text-[#8B1E1E]">Gemini AI Pickle Craft & ERP Advisor</h3>
              <p className="text-xs text-[#2B1B12]/70">Automated spice procurement, batch curing cycle analysis, and regional sales forecast</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => getAiInsight('raw-material-forecast')}
              className="px-3.5 py-1.5 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-[#FFFDF9] text-xs font-bold transition-colors shadow-xs"
            >
              {aiLoading ? 'Analyzing...' : 'Raw Material Forecast'}
            </button>
            <button
              onClick={() => getAiInsight('production-optimization')}
              className="px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-colors shadow-xs"
            >
              Curing Advice
            </button>
          </div>
        </div>

        {aiInsight && (
          <div className="p-4 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] text-xs font-medium text-[#2B1B12] leading-relaxed shadow-xs">
            {aiInsight}
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales vs Expenses Bar Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E]">Monthly Revenue vs Expenses (₹)</h3>
            <span className="text-xs font-bold text-[#D97706] font-serif">2026 Fiscal Year</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D7C3" opacity={0.6} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#2B1B12' }} />
                <YAxis tick={{ fontSize: 12, fill: '#2B1B12' }} />
                <Tooltip
                  formatter={(val: any) => [`₹${val.toLocaleString('en-IN')}`, '']}
                  contentStyle={{ backgroundColor: '#2B1B12', borderColor: '#8B1E1E', borderRadius: '12px', color: '#FFFDF9' }}
                />
                <Bar dataKey="Sales" fill="#8B1E1E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expenses" fill="#D97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share Pie Chart */}
        <div className="p-6 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand space-y-4">
          <h3 className="text-base font-serif font-bold text-[#8B1E1E]">Sales Share by Pickle Category</h3>
          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  <Cell fill="#8B1E1E" />
                  <Cell fill="#D97706" />
                  <Cell fill="#556B2F" />
                  <Cell fill="#B45309" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E8D7C3] text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full shrink-0 bg-[#8B1E1E]" />
              <span className="truncate text-[#2B1B12] font-medium">Veg Pickles (55%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full shrink-0 bg-[#D97706]" />
              <span className="truncate text-[#2B1B12] font-medium">Non-Veg Pickles (25%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full shrink-0 bg-[#556B2F]" />
              <span className="truncate text-[#2B1B12] font-medium">Spice Powders (12%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full shrink-0 bg-[#B45309]" />
              <span className="truncate text-[#2B1B12] font-medium">Fresh Chutneys (8%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders & Audit Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="p-6 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E]">Recent Sales Orders</h3>
            <button onClick={() => handleNav('orders')} className="text-xs font-bold text-[#8B1E1E] hover:underline font-serif">
              View All Orders →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7EDDC] text-[#8B1E1E] uppercase font-bold border-b border-[#E8D7C3] font-serif">
                <tr>
                  <th className="p-2.5">Order #</th>
                  <th className="p-2.5">Dealer / Client</th>
                  <th className="p-2.5">Amount</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7C3]">
                {summary?.recentOrders?.map((ord: any) => (
                  <tr key={ord.id} className="hover:bg-[#FFF8EE]">
                    <td className="p-2.5 font-bold text-[#8B1E1E]">{ord.orderNumber}</td>
                    <td className="p-2.5 font-medium text-[#2B1B12]">{ord.dealerCustomerName}</td>
                    <td className="p-2.5 font-semibold text-[#2B1B12]">₹{ord.grandTotal.toLocaleString('en-IN')}</td>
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
        <div className="p-6 rounded-2xl bg-[#FFFDF9] border border-[#E8D7C3] shadow-brand space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E]">Live Audit Activity Stream</h3>
            <button onClick={() => handleNav('audit-logs')} className="text-xs font-bold text-[#8B1E1E] hover:underline font-serif">
              Full Logs →
            </button>
          </div>

          <div className="space-y-3">
            {summary?.recentLogs?.map((log: any) => (
              <div key={log.id} className="p-3 rounded-xl bg-[#FFF8EE] border border-[#E8D7C3]/60 flex items-start gap-3 text-xs">
                <div className="p-2 rounded-lg bg-[#8B1E1E] text-white font-serif font-bold shrink-0">
                  {log.userRole?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#2B1B12] truncate">{log.userName}</span>
                    <span className="text-[10px] text-[#2B1B12]/60">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-[#2B1B12]/80 mt-0.5 truncate">{log.details}</p>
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

