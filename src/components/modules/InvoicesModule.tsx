import React, { useState, useEffect } from 'react';
import { FileText, Printer, Eye, Search, CheckCircle2 } from 'lucide-react';
import { Invoice } from '../../types/index';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ExportButton } from '../common/ExportButton';

export const InvoicesModule: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    fetch('/api/invoices')
      .then((r) => r.json())
      .then((data) => setInvoices(data))
      .catch((e) => console.error(e));
  }, []);

  const filtered = invoices.filter(
    (i) => i.invoiceNumber.toLowerCase().includes(search.toLowerCase()) || i.dealerCustomerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FileText className="w-7 h-7 text-amber-500" /> GST Tax Invoices
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Generate compliance tax invoices with CGST/SGST, HSN code 20019090, and bank settlement details.</p>
        </div>

        <ExportButton data={invoices} filename="Madhu_Pickle_GST_Invoices" />
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Invoice # or Dealer Name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Billed To</th>
                <th className="p-3.5">Invoice Date</th>
                <th className="p-3.5">Due Date</th>
                <th className="p-3.5">Grand Total</th>
                <th className="p-3.5">Pending Due</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Print Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">{inv.invoiceNumber}</td>
                  <td className="p-3.5 font-extrabold text-slate-900 dark:text-slate-100">{inv.dealerCustomerName}</td>
                  <td className="p-3.5 text-slate-500">{inv.date}</td>
                  <td className="p-3.5 text-slate-500">{inv.dueDate}</td>
                  <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">₹{inv.grandTotal.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 font-bold text-amber-500">₹{inv.dueAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3.5">
                    <Badge variant={inv.status === 'Fully Paid' ? 'success' : inv.status === 'Partially Paid' ? 'warning' : 'danger'}>
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-bold transition-colors"
                      title="View & Print Invoice"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable GST Tax Invoice Viewer */}
      <Modal isOpen={!!selectedInvoice} onClose={() => setSelectedInvoice(null)} title="GST Tax Invoice Viewer" maxWidth="4xl">
        {selectedInvoice && (
          <div className="space-y-6 p-4 text-xs text-slate-900 dark:text-slate-100 print:p-0">
            {/* Invoice Header */}
            <div className="flex items-start justify-between border-b pb-4 border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-black text-amber-600">MADHU'S PICKLE ERP</h2>
                <p className="text-slate-500">Authentic Traditional Andhra & South Indian Pickles</p>
                <p className="text-slate-500 mt-1">Plot 42, Autonagar Industrial Area, Vijayawada, AP - 520007</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300">FSSAI Lic No: 10121001000456 | GSTIN: 37AABCM9988P1Z5</p>
              </div>

              <div className="text-right">
                <span className="text-lg font-black uppercase text-amber-500 block">TAX INVOICE</span>
                <p className="font-mono font-bold text-sm">{selectedInvoice.invoiceNumber}</p>
                <p className="text-slate-500">Date: {selectedInvoice.date}</p>
                <p className="text-slate-500">Due Date: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            {/* Bill To */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Billed To Dealer / Customer</span>
              <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{selectedInvoice.dealerCustomerName}</p>
              <p className="text-slate-500">{selectedInvoice.address}</p>
              {selectedInvoice.gstin && <p className="font-mono text-slate-700 dark:text-slate-300">GSTIN: {selectedInvoice.gstin}</p>}
            </div>

            {/* Items Table */}
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b bg-slate-100 dark:bg-slate-800 font-bold uppercase text-slate-600 dark:text-slate-300">
                  <th className="p-2">Item Description</th>
                  <th className="p-2">HSN</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Unit Rate</th>
                  <th className="p-2 text-right">Taxable Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {selectedInvoice.items?.map((itm) => (
                  <tr key={itm.id}>
                    <td className="p-2 font-bold">{itm.productName}</td>
                    <td className="p-2 font-mono">{selectedInvoice.hsnCode}</td>
                    <td className="p-2 font-bold">{itm.quantity} Jars</td>
                    <td className="p-2">₹{itm.unitPrice}</td>
                    <td className="p-2 text-right font-bold">₹{(itm.quantity * itm.unitPrice).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tax Breakdown & Settlement */}
            <div className="flex flex-col md:flex-row justify-between gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                <span className="font-bold text-amber-600 block">Bank Account Settlement Details</span>
                <p>Bank: State Bank of India | A/c: 38190012345678</p>
                <p>IFSC: SBIN0004321 | UPI: madhuspickle@sbi</p>
              </div>

              <div className="w-full md:w-64 space-y-1.5 text-xs text-right">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-bold">₹{selectedInvoice.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">CGST (6%)</span>
                  <span>₹{selectedInvoice.cgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">SGST (6%)</span>
                  <span>₹{selectedInvoice.sgst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-amber-500 pt-2 border-t">
                  <span>Grand Total</span>
                  <span>₹{selectedInvoice.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold flex items-center gap-2"
              >
                <Printer className="w-4 h-4" /> Print Tax Invoice PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
