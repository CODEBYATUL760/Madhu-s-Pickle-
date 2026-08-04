import React, { useState, useEffect } from 'react';
import {
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Download,
  Printer,
  Calendar,
  Filter,
  PieChart,
  BarChart3,
  Layers,
  Users,
  ShieldCheck,
  Package,
  RefreshCw,
  Clock
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { useToast } from '../../context/ToastContext';
import { Order, Invoice, Expense, Product, RawMaterial, CustomerDealer } from '../../types/index';

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-[#FFFDF9] border border-[#E8D7C3] rounded-2xl shadow-xs transition-shadow ${className}`}>
    {children}
  </div>
);

export const ReportsModule: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'sales' | 'pnl' | 'gst' | 'inventory' | 'customers'>('pnl');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [dealers, setDealers] = useState<CustomerDealer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [ordRes, invRes, expRes, prdRes, rmRes, dlrRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/invoices'),
        fetch('/api/expenses'),
        fetch('/api/products'),
        fetch('/api/raw-materials'),
        fetch('/api/dealers-customers'),
      ]);

      const [ord, inv, exp, prd, rm, dlr] = await Promise.all([
        ordRes.json(),
        invRes.json(),
        expRes.json(),
        prdRes.json(),
        rmRes.json(),
        dlrRes.json(),
      ]);

      setOrders(Array.isArray(ord) ? ord : []);
      setInvoices(Array.isArray(inv) ? inv : []);
      setExpenses(Array.isArray(exp) ? exp : []);
      setProducts(Array.isArray(prd) ? prd : []);
      setRawMaterials(Array.isArray(rm) ? rm : []);
      setDealers(Array.isArray(dlr) ? dlr : []);
    } catch (e) {
      console.error('Failed to load report metrics:', e);
      showToast('Error loading financial analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  // Calculate Metrics
  const totalGrossRevenue = orders.reduce((acc, o) => acc + (o.grandTotal || 0), 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const totalTaxCollected = invoices.reduce((acc, i) => acc + (i.totalTax || 0), 0);
  const totalPendingInvoices = invoices.reduce((acc, i) => acc + (i.dueAmount || 0), 0);
  const netProfit = totalGrossRevenue - totalExpenses;
  const profitMarginPercent = totalGrossRevenue > 0 ? ((netProfit / totalGrossRevenue) * 100).toFixed(1) : '0';

  // Inventory valuation
  const finishedStockValuation = products.reduce((acc, p) => acc + p.stock * p.wholesalePrice, 0);
  const rawMaterialValuation = rawMaterials.reduce((acc, rm) => acc + rm.currentStock * rm.unitCost, 0);

  // CSV Exporter
  const handleExportCSV = (reportName: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportName}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${reportName} to CSV`, 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px] text-[#2B1B12]/60 font-serif font-semibold">
        <RefreshCw className="w-6 h-6 animate-spin text-[#8B1E1E] mr-3" />
        Calculating Financial Ledgers & GST Analytics...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8D7C3]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D97706]/15 text-[#B45309] border border-[#D97706]/30 text-xs font-serif font-bold mb-2">
            <ShieldCheck className="w-4 h-4 text-[#8B1E1E]" /> GST & Financial Audit System
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-black text-[#8B1E1E]">Business Reports & P&L Analytics</h1>
          <p className="text-xs text-[#2B1B12]/70 mt-1">Real-time revenue, expense breakdown, tax liability, and valuation statements.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] hover:bg-[#F7EDDC] text-[#2B1B12] font-medium text-xs flex items-center gap-2 shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4 text-[#8B1E1E]" />
            <span>Print Ledger</span>
          </button>

          <button
            onClick={() => {
              if (activeTab === 'pnl') {
                handleExportCSV(
                  'Profit_And_Loss_Statement',
                  ['Metric', 'Amount (INR)'],
                  [
                    ['Total Gross Revenue', totalGrossRevenue],
                    ['Operating Expenses', totalExpenses],
                    ['Net Profit', netProfit],
                    ['Profit Margin %', `${profitMarginPercent}%`],
                    ['GST Tax Collected', totalTaxCollected],
                    ['Finished Pickle Inventory Value', finishedStockValuation],
                    ['Raw Materials Stock Value', rawMaterialValuation],
                  ]
                );
              } else if (activeTab === 'gst') {
                handleExportCSV(
                  'GST_Tax_Report',
                  ['Invoice #', 'Customer/Dealer', 'Date', 'Taxable Subtotal', 'CGST', 'SGST', 'Grand Total'],
                  invoices.map((inv) => [inv.invoiceNumber, inv.dealerCustomerName, inv.date, inv.subtotal, inv.cgst, inv.sgst, inv.grandTotal])
                );
              } else {
                handleExportCSV(
                  'Sales_Orders_Report',
                  ['Order #', 'Dealer/Customer', 'Date', 'Status', 'Grand Total', 'Paid Amount'],
                  orders.map((o) => [o.orderNumber, o.dealerCustomerName, o.orderDate, o.orderStatus, o.grandTotal, o.paidAmount])
                );
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-white font-serif font-bold text-xs flex items-center gap-2 shadow-brand transition-colors"
          >
            <Download className="w-4 h-4 text-[#D97706]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border-l-4 border-l-[#8B1E1E] bg-[#FFFDF9]">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-serif font-bold text-[#8B1E1E] uppercase tracking-wider">Gross Sales Revenue</span>
            <div className="p-2 rounded-xl bg-[#8B1E1E]/10 text-[#8B1E1E]">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-serif font-black text-[#2B1B12]">₹{totalGrossRevenue.toLocaleString('en-IN')}</div>
          <p className="text-[11px] text-[#2B1B12]/60 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-[#556B2F]" />
            <span>{orders.length} Wholesale & Retail Orders</span>
          </p>
        </Card>

        <Card className="p-5 border-l-4 border-l-[#D97706] bg-[#FFFDF9]">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-serif font-bold text-[#B45309] uppercase tracking-wider">Net Profit</span>
            <div className="p-2 rounded-xl bg-[#D97706]/15 text-[#B45309]">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className={`text-2xl font-serif font-black ${netProfit >= 0 ? 'text-[#556B2F]' : 'text-[#8B1E1E]'}`}>
            ₹{netProfit.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#2B1B12]/60 mt-1">
            <span className="font-serif font-bold text-[#D97706]">{profitMarginPercent}%</span> Margin on Gross Sales
          </p>
        </Card>

        <Card className="p-5 border-l-4 border-l-[#556B2F] bg-[#FFFDF9]">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-serif font-bold text-[#556B2F] uppercase tracking-wider">GST Tax Liabilities</span>
            <div className="p-2 rounded-xl bg-[#556B2F]/15 text-[#556B2F]">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-serif font-black text-[#2B1B12]">₹{totalTaxCollected.toLocaleString('en-IN')}</div>
          <p className="text-[11px] text-[#2B1B12]/60 mt-1">12% Pickle GST (CGST + SGST)</p>
        </Card>

        <Card className="p-5 border-l-4 border-l-[#2B1B12] bg-[#FFFDF9]">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-serif font-bold text-[#2B1B12] uppercase tracking-wider">Total Stock Value</span>
            <div className="p-2 rounded-xl bg-[#F7EDDC] text-[#2B1B12]">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-serif font-black text-[#2B1B12]">
            ₹{(finishedStockValuation + rawMaterialValuation).toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-[#2B1B12]/60 mt-1">Finished Jars + Raw Materials</p>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-[#E8D7C3] overflow-x-auto pb-1 smooth-scroll">
        {[
          { id: 'pnl', label: 'Profit & Loss Statement', icon: TrendingUp },
          { id: 'sales', label: 'Sales & Orders Summary', icon: BarChart3 },
          { id: 'gst', label: 'GST Tax Ledger (HSN 2001)', icon: FileText },
          { id: 'inventory', label: 'Stock Valuation & Aging', icon: Layers },
          { id: 'customers', label: 'Dealer Dues & Ledgers', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl font-serif font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap min-h-[40px] ${
                isActive
                  ? 'bg-[#8B1E1E] text-white shadow-brand'
                  : 'bg-[#FFFDF9] text-[#2B1B12] hover:bg-[#F7EDDC] border border-[#E8D7C3]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#D97706]' : 'text-[#8B1E1E]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content: P&L Statement */}
      {activeTab === 'pnl' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-8 p-6 bg-[#FFFDF9] border-[#E8D7C3]">
            <h3 className="text-lg font-serif font-bold text-[#8B1E1E] mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#D97706]" /> Financial Income & Expense Ledger
            </h3>

            <div className="space-y-4 text-xs font-medium text-[#2B1B12]">
              {/* Income */}
              <div className="p-4 rounded-2xl bg-[#556B2F]/10 border border-[#556B2F]/30 space-y-2">
                <div className="flex justify-between items-center text-sm font-serif font-bold text-[#556B2F]">
                  <span>Total Operating Income / Sales</span>
                  <span>₹{totalGrossRevenue.toLocaleString('en-IN')}</span>
                </div>
                <div className="pl-4 space-y-1 text-[#2B1B12]/80 border-l-2 border-[#556B2F]">
                  <div className="flex justify-between">
                    <span>Pickle Jar Sales (Wholesale & Retail)</span>
                    <span>₹{totalGrossRevenue.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Expenses */}
              <div className="p-4 rounded-2xl bg-[#8B1E1E]/10 border border-[#8B1E1E]/30 space-y-2">
                <div className="flex justify-between items-center text-sm font-serif font-bold text-[#8B1E1E]">
                  <span>Total Operating Expenses</span>
                  <span>₹{totalExpenses.toLocaleString('en-IN')}</span>
                </div>
                <div className="pl-4 space-y-2 text-[#2B1B12]/80 border-l-2 border-[#8B1E1E]">
                  {expenses.map((exp) => (
                    <div key={exp.id} className="flex justify-between items-center">
                      <span>{exp.category} ({exp.notes || exp.vendorName || 'Expense'})</span>
                      <span className="font-bold">₹{exp.amount.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  {expenses.length === 0 && <div className="text-xs text-[#2B1B12]/60">No expenses recorded yet.</div>}
                </div>
              </div>

              {/* Net Profit Summary */}
              <div className="p-5 rounded-2xl bg-[#F7EDDC] border border-[#E8D7C3] flex justify-between items-center text-base font-serif font-bold">
                <span className="text-[#8B1E1E]">Net Operating Profit (EBITDA)</span>
                <span className={`text-xl font-extrabold ${netProfit >= 0 ? 'text-[#556B2F]' : 'text-[#8B1E1E]'}`}>
                  ₹{netProfit.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-4 p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E]">Key Financial Ratios</h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F7EDDC]/50 border border-[#E8D7C3] flex justify-between items-center">
                <span className="font-medium">Profit Margin</span>
                <span className="font-serif font-bold text-[#D97706] text-sm">{profitMarginPercent}%</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7EDDC]/50 border border-[#E8D7C3] flex justify-between items-center">
                <span className="font-medium">Outstanding Receiver Ratio</span>
                <span className="font-serif font-bold text-[#8B1E1E] text-sm">
                  {totalGrossRevenue > 0 ? ((totalPendingInvoices / totalGrossRevenue) * 100).toFixed(1) : 0}%
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F7EDDC]/50 border border-[#E8D7C3] flex justify-between items-center">
                <span className="font-medium">Raw Material Stock Ratio</span>
                <span className="font-serif font-bold text-[#556B2F] text-sm">
                  ₹{rawMaterialValuation.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Tab Content: GST Tax Report */}
      {activeTab === 'gst' && (
        <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h3 className="text-lg font-serif font-bold text-[#8B1E1E]">GST Tax Return Ledger (HSN 2001 - Pickles)</h3>
              <p className="text-xs text-[#2B1B12]/70">Calculated 12% GST split into 6% CGST and 6% SGST for tax filing.</p>
            </div>
            <Badge variant="amber">FSSAI & GST Ready</Badge>
          </div>

          <div className="overflow-x-auto smooth-scroll">
            <table className="w-full text-xs text-left text-[#2B1B12] divide-y divide-[#E8D7C3]">
              <thead className="bg-[#F7EDDC] font-serif font-bold text-[#8B1E1E]">
                <tr>
                  <th className="p-3">Invoice #</th>
                  <th className="p-3">Customer / Dealer</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Taxable Amount</th>
                  <th className="p-3 text-right">CGST (6%)</th>
                  <th className="p-3 text-right">SGST (6%)</th>
                  <th className="p-3 text-right">Total Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7C3]/60">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F7EDDC]/30">
                    <td className="p-3 font-bold text-[#8B1E1E]">{inv.invoiceNumber}</td>
                    <td className="p-3 font-semibold">{inv.dealerCustomerName}</td>
                    <td className="p-3 text-[#2B1B12]/70">{inv.date}</td>
                    <td className="p-3 text-right font-medium">₹{inv.subtotal.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold text-[#D97706]">₹{(inv.cgst || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold text-[#D97706]">₹{(inv.sgst || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold">₹{inv.grandTotal.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab Content: Sales Summary */}
      {activeTab === 'sales' && (
        <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3]">
          <h3 className="text-lg font-serif font-bold text-[#8B1E1E] mb-4">Completed Sales Orders History</h3>
          <div className="overflow-x-auto smooth-scroll">
            <table className="w-full text-xs text-left text-[#2B1B12] divide-y divide-[#E8D7C3]">
              <thead className="bg-[#F7EDDC] font-serif font-bold text-[#8B1E1E]">
                <tr>
                  <th className="p-3">Order #</th>
                  <th className="p-3">Dealer / Client</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Grand Total</th>
                  <th className="p-3 text-right">Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7C3]/60">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7EDDC]/30">
                    <td className="p-3 font-bold text-[#8B1E1E]">{ord.orderNumber}</td>
                    <td className="p-3 font-semibold">{ord.dealerCustomerName}</td>
                    <td className="p-3 text-[#2B1B12]/70">{ord.orderDate}</td>
                    <td className="p-3">
                      <Badge variant={ord.orderStatus === 'Delivered' ? 'success' : 'amber'}>{ord.orderStatus}</Badge>
                    </td>
                    <td className="p-3 text-right font-bold">₹{ord.grandTotal.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-bold text-[#556B2F]">₹{ord.paidAmount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Tab Content: Inventory Valuation */}
      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3]">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E] mb-3">Finished Pickle Jars Stock Valuation</h3>
            <div className="space-y-2 text-xs">
              {products.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[#F7EDDC]/40 border border-[#E8D7C3] flex justify-between items-center">
                  <div>
                    <div className="font-bold text-[#2B1B12]">{p.name} ({p.jarSize})</div>
                    <div className="text-[11px] text-[#2B1B12]/60">{p.stock} units @ ₹{p.wholesalePrice}/unit</div>
                  </div>
                  <div className="font-serif font-bold text-[#8B1E1E]">₹{(p.stock * p.wholesalePrice).toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3]">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E] mb-3">Raw Materials & Oil Stock Valuation</h3>
            <div className="space-y-2 text-xs">
              {rawMaterials.map((rm) => (
                <div key={rm.id} className="p-3 rounded-xl bg-[#F7EDDC]/40 border border-[#E8D7C3] flex justify-between items-center">
                  <div>
                    <div className="font-bold text-[#2B1B12]">{rm.name}</div>
                    <div className="text-[11px] text-[#2B1B12]/60">{rm.currentStock} {rm.unit} @ ₹{rm.unitCost}/{rm.unit}</div>
                  </div>
                  <div className="font-serif font-bold text-[#D97706]">₹{(rm.currentStock * rm.unitCost).toLocaleString('en-IN')}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Tab Content: Dealer Dues */}
      {activeTab === 'customers' && (
        <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3]">
          <h3 className="text-lg font-serif font-bold text-[#8B1E1E] mb-4">Dealers & Wholesale Customer Outstanding Balances</h3>
          <div className="overflow-x-auto smooth-scroll">
            <table className="w-full text-xs text-left text-[#2B1B12] divide-y divide-[#E8D7C3]">
              <thead className="bg-[#F7EDDC] font-serif font-bold text-[#8B1E1E]">
                <tr>
                  <th className="p-3">Dealer / Client Name</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Credit Limit</th>
                  <th className="p-3 text-right">Outstanding Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7C3]/60">
                {dealers.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F7EDDC]/30">
                    <td className="p-3 font-bold text-[#2B1B12]">{d.name} {d.businessName ? `(${d.businessName})` : ''}</td>
                    <td className="p-3">
                      <Badge variant={d.type === 'Dealer' ? 'purple' : 'neutral'}>{d.type}</Badge>
                    </td>
                    <td className="p-3 text-[#2B1B12]/70">{d.phone}</td>
                    <td className="p-3 font-medium">₹{d.creditLimit.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-serif font-bold text-[#8B1E1E]">₹{d.currentBalance.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
