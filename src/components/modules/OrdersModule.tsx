import React, { useState, useEffect, useMemo, useCallback, useDeferredValue } from 'react';
import { ShoppingBag, Plus, Search, Eye } from 'lucide-react';
import { Order, Product, CustomerDealer } from '../../types/index';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ExportButton } from '../common/ExportButton';
import { useToast } from '../../context/ToastContext';

export const OrdersModule: React.FC = React.memo(() => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [dealers, setDealers] = useState<CustomerDealer[]>([]);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  // New Order Form State
  const [selectedDealerId, setSelectedDealerId] = useState('');
  const [orderItems, setOrderItems] = useState<{ productId: string; quantity: number }[]>([]);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI / QR' | 'Bank Transfer' | 'Cheque'>('UPI / QR');

  const fetchData = useCallback(() => {
    Promise.all([
      fetch('/api/orders').then((r) => r.json()),
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/dealers-customers').then((r) => r.json()),
    ])
      .then(([oData, pData, dData]) => {
        setOrders(oData);
        setProducts(pData);
        setDealers(dData);
        if (dData.length > 0 && !selectedDealerId) setSelectedDealerId(dData[0].id);
        if (pData.length > 0 && orderItems.length === 0) {
          setOrderItems([{ productId: pData[0].id, quantity: 10 }]);
        }
      })
      .catch((e) => console.error(e));
  }, [selectedDealerId, orderItems.length]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddItemRow = useCallback(() => {
    if (products.length > 0) {
      setOrderItems((prev) => [...prev, { productId: products[0].id, quantity: 10 }]);
    }
  }, [products]);

  const handleRemoveItemRow = useCallback((idx: number) => {
    setOrderItems((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleCreateOrder = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const dealer = dealers.find((d) => d.id === selectedDealerId);
    if (!dealer) return;

    let subtotal = 0;
    const formattedItems = orderItems.map((item, idx) => {
      const p = products.find((prd) => prd.id === item.productId);
      const unitPrice = p ? p.wholesalePrice : 200;
      const lineTotal = unitPrice * item.quantity;
      const taxAmount = lineTotal * 0.12;
      subtotal += lineTotal;
      return {
        id: `itm-${idx}-${Date.now()}`,
        productId: item.productId,
        productName: p ? `${p.name} (${p.jarSize})` : 'Avakaya Pickle',
        jarSize: p ? p.jarSize : '500g',
        unitPrice,
        quantity: item.quantity,
        taxAmount,
        totalPrice: lineTotal + taxAmount,
      };
    });

    const taxTotal = subtotal * 0.12;
    const grandTotal = subtotal + taxTotal;

    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dealerCustomerId: dealer.id,
        dealerCustomerName: dealer.businessName || dealer.name,
        dealerCustomerType: dealer.type,
        items: formattedItems,
        subtotal,
        taxTotal,
        discount: 0,
        grandTotal,
        paidAmount,
        paymentStatus: paidAmount >= grandTotal ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Unpaid',
        orderStatus: 'Confirmed',
        paymentMode,
        createdBy: 'Sales Staff',
      }),
    });

    showToast('Sales Order & Tax Invoice created successfully', 'success');
    setIsModalOpen(false);
    fetchData();
  }, [dealers, selectedDealerId, orderItems, products, paidAmount, paymentMode, showToast, fetchData]);

  const filtered = useMemo(() => {
    const s = deferredSearch.toLowerCase();
    return orders.filter(
      (o) => o.orderNumber.toLowerCase().includes(s) || o.dealerCustomerName.toLowerCase().includes(s)
    );
  }, [orders, deferredSearch]);


  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShoppingBag className="w-7 h-7 text-amber-500" /> Sales Orders & Wholesale Orders
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Book dealer orders, calculate 12% GST tax, auto-generate invoices, and track dispatch.</p>
        </div>

        <div className="flex items-center gap-3">
          <ExportButton data={orders} filename="Madhu_Pickle_Sales_Orders" />
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Create Sales Order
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
            placeholder="Search Order # or Dealer name..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Dealer / Client</th>
                <th className="p-3.5">Order Date</th>
                <th className="p-3.5">Total Amount</th>
                <th className="p-3.5">Paid Amount</th>
                <th className="p-3.5">Payment Status</th>
                <th className="p-3.5">Order Status</th>
                <th className="p-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3.5 font-mono font-bold text-amber-600 dark:text-amber-400">{o.orderNumber}</td>
                  <td className="p-3.5 font-extrabold text-slate-900 dark:text-slate-100">{o.dealerCustomerName}</td>
                  <td className="p-3.5 text-slate-500">{o.orderDate}</td>
                  <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">₹{o.grandTotal.toLocaleString('en-IN')}</td>
                  <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400">₹{o.paidAmount.toLocaleString('en-IN')}</td>
                  <td className="p-3.5">
                    <Badge variant={o.paymentStatus === 'Paid' ? 'success' : o.paymentStatus === 'Partial' ? 'warning' : 'danger'}>
                      {o.paymentStatus}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <Badge variant={o.orderStatus === 'Delivered' ? 'success' : 'info'}>
                      {o.orderStatus}
                    </Badge>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setViewingOrder(o)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                      title="View Order Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Order Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Sales Order" maxWidth="2xl">
        <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Dealer / Client</label>
            <select
              value={selectedDealerId}
              onChange={(e) => setSelectedDealerId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold outline-none"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} {d.businessName ? `(${d.businessName})` : ''} - {d.city}
                </option>
              ))}
            </select>
          </div>

          {/* Line Items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between font-bold text-slate-700 dark:text-slate-300">
              <span>Order Line Items</span>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-amber-600 dark:text-amber-400 text-xs font-bold hover:underline"
              >
                + Add Product Line
              </button>
            </div>

            {orderItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <select
                  value={item.productId}
                  onChange={(e) => {
                    const newItems = [...orderItems];
                    newItems[idx].productId = e.target.value;
                    setOrderItems(newItems);
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.jarSize}) - ₹{p.wholesalePrice}
                    </option>
                  ))}
                </select>

                <div className="w-24">
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => {
                      const newItems = [...orderItems];
                      newItems[idx].quantity = Number(e.target.value);
                      setOrderItems(newItems);
                    }}
                    placeholder="Qty Jars"
                    className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                  />
                </div>

                {orderItems.length > 1 && (
                  <button type="button" onClick={() => handleRemoveItemRow(idx)} className="text-red-500 font-bold text-xs p-1">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Advance Payment Received (₹)</label>
              <input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="UPI / QR">UPI / QR</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-amber-500 font-bold text-slate-950">
              Submit Sales Order
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal isOpen={!!viewingOrder} onClose={() => setViewingOrder(null)} title={`Order ${viewingOrder?.orderNumber}`}>
        <div className="space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-sm block text-slate-900 dark:text-slate-100">{viewingOrder?.dealerCustomerName}</span>
              <span className="text-slate-500">Order Date: {viewingOrder?.orderDate}</span>
            </div>
            <Badge variant={viewingOrder?.orderStatus === 'Delivered' ? 'success' : 'info'}>{viewingOrder?.orderStatus}</Badge>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {viewingOrder?.items?.map((item) => (
              <div key={item.id} className="py-2 flex items-center justify-between">
                <div>
                  <div className="font-bold">{item.productName}</div>
                  <div className="text-[10px] text-slate-400">Qty: {item.quantity} Jars @ ₹{item.unitPrice}/jar</div>
                </div>
                <div className="font-bold">₹{item.totalPrice.toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-black text-sm text-slate-900 dark:text-slate-100">
            <span>Grand Total (incl. 12% GST)</span>
            <span className="text-amber-500">₹{viewingOrder?.grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </Modal>
    </div>
  );
});

OrdersModule.displayName = 'OrdersModule';

