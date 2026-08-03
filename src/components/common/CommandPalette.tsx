import React, { useState, useEffect } from 'react';
import { Search, Package, ShoppingBag, Users, FileText, X } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = React.memo(({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      // Fetch and search across modules
      Promise.all([
        fetch('/api/products').then((r) => r.json()),
        fetch('/api/orders').then((r) => r.json()),
        fetch('/api/raw-materials').then((r) => r.json()),
        fetch('/api/dealers-customers').then((r) => r.json()),
      ])
        .then(([products, orders, rawMaterials, dealers]) => {
          const matches: any[] = [];

          products.forEach((p: any) => {
            if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
              matches.push({ type: 'Product', title: p.name, subtitle: `${p.code} • Stock: ${p.stock} jars`, module: 'products', icon: Package });
            }
          });

          orders.forEach((o: any) => {
            if (o.orderNumber.toLowerCase().includes(q) || o.dealerCustomerName.toLowerCase().includes(q)) {
              matches.push({ type: 'Order', title: o.orderNumber, subtitle: `${o.dealerCustomerName} • ₹${o.grandTotal}`, module: 'orders', icon: ShoppingBag });
            }
          });

          rawMaterials.forEach((rm: any) => {
            if (rm.name.toLowerCase().includes(q) || rm.code.toLowerCase().includes(q)) {
              matches.push({ type: 'Raw Material', title: rm.name, subtitle: `${rm.code} • ${rm.currentStock} ${rm.unit}`, module: 'raw-materials', icon: FileText });
            }
          });

          dealers.forEach((d: any) => {
            if (d.name.toLowerCase().includes(q) || (d.businessName && d.businessName.toLowerCase().includes(q))) {
              matches.push({ type: d.type, title: d.name, subtitle: `${d.city}, ${d.state} • ${d.phone}`, module: 'dealers', icon: Users });
            }
          });

          setResults(matches.slice(0, 10));
        })
        .catch((err) => console.error(err));
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-950/70 gpu-layer animate-fast-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col gpu-layer">
        <div className="flex items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Products, Orders, Dealers, Raw Materials... (Press ESC to exit)"
            className="w-full bg-transparent border-none outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400 text-sm font-medium"
            autoFocus
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800 smooth-scroll">
          {query.trim() && results.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-500">No results found for "{query}"</div>
          )}

          {!query.trim() && (
            <div className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Navigation Shortcuts</div>
          )}

          {!query.trim() && [
            { title: 'Create Daily Report', module: 'daily-report' },
            { title: 'View Inventory & Stock', module: 'inventory' },
            { title: 'Manufacturing Batches', module: 'manufacturing' },
            { title: 'Sales Orders', module: 'orders' },
            { title: 'System Analytics & GST Reports', module: 'reports' },
          ].map((sc, i) => (
            <button
              key={i}
              onClick={() => {
                onNavigate(sc.module);
                onClose();
              }}
              className="w-full flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg text-left transition-colors"
            >
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{sc.title}</span>
              <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">Jump to →</span>
            </button>
          ))}

          {results.map((res, idx) => {
            const Icon = res.icon || Package;
            return (
              <button
                key={idx}
                onClick={() => {
                  onNavigate(res.module);
                  onClose();
                }}
                className="w-full flex items-center gap-3 p-3 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg text-left transition-colors"
              >
                <div className="p-2 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span>{res.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">{res.type}</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{res.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

CommandPalette.displayName = 'CommandPalette';

