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
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-[#2B1B12]/60 gpu-layer animate-fast-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-[#FFFDF9] rounded-2xl shadow-brand-lg border border-[#E8D7C3] overflow-hidden flex flex-col gpu-layer">
        <div className="flex items-center px-4 py-3 border-b border-[#E8D7C3] gap-3 bg-[#F7EDDC]/50">
          <Search className="w-5 h-5 text-[#8B1E1E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Mango Pickles, Spices, Orders, Dealers... (Press ESC)"
            className="w-full bg-transparent border-none outline-none text-[#2B1B12] placeholder-[#2B1B12]/50 text-sm font-medium"
            autoFocus
          />
          <button onClick={onClose} className="p-1 text-[#2B1B12]/60 hover:text-[#8B1E1E]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-[#E8D7C3]/60 smooth-scroll text-[#2B1B12]">
          {query.trim() && results.length === 0 && (
            <div className="p-8 text-center text-sm text-[#2B1B12]/60">No results found for "{query}"</div>
          )}

          {!query.trim() && (
            <div className="p-4 text-xs font-serif font-bold text-[#8B1E1E] uppercase tracking-wider">Quick ERP Navigation</div>
          )}

          {!query.trim() && [
            { title: 'Submit Daily Report', module: 'daily-report' },
            { title: 'Finished Pickle Stock Inventory', module: 'inventory' },
            { title: 'Batch Production & Curing', module: 'manufacturing' },
            { title: 'Sales Orders & Invoices', module: 'orders' },
            { title: 'Business P&L & GST Analytics', module: 'reports' },
          ].map((sc, i) => (
            <button
              key={i}
              onClick={() => {
                onNavigate(sc.module);
                onClose();
              }}
              className="w-full flex items-center justify-between p-3 hover:bg-[#FFF8EE] rounded-xl text-left transition-colors"
            >
              <span className="text-sm font-medium text-[#2B1B12]">{sc.title}</span>
              <span className="text-xs text-[#8B1E1E] font-serif font-bold">Jump to →</span>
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
                className="w-full flex items-center gap-3 p-3 hover:bg-[#F7EDDC] rounded-xl text-left transition-colors"
              >
                <div className="p-2 rounded-lg bg-[#8B1E1E] text-[#FFFDF9]">
                  <Icon className="w-4 h-4 text-[#D97706]" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#2B1B12] flex items-center gap-2">
                    <span>{res.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#D97706]/15 text-[#B45309] font-serif font-bold">{res.type}</span>
                  </div>
                  <div className="text-xs text-[#2B1B12]/70">{res.subtitle}</div>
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

