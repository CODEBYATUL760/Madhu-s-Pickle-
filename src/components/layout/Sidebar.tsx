import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Layers,
  Boxes,
  Leaf,
  Factory,
  ShoppingBag,
  Users,
  FileText,
  CreditCard,
  Receipt,
  Truck,
  Building2,
  UserCheck,
  CalendarCheck,
  Wallet,
  BarChart3,
  Calendar,
  HardDriveDownload,
  Settings,
  History,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types/index';

interface SidebarProps {
  activeModule: string;
  onSelectModule?: (mod: string) => void;
  setActiveModule?: (mod: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isCollapsed?: boolean;
  setIsCollapsed?: (c: boolean) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  badge?: string;
  roles?: Role[];
}

interface NavGroup {
  groupName: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = React.memo(({
  activeModule,
  onSelectModule,
  setActiveModule,
  isOpen = false,
  onClose,
  isCollapsed: controlledIsCollapsed,
  setIsCollapsed: controlledSetIsCollapsed,
}) => {
  const { user, role } = useAuth();
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  const isCollapsed = controlledIsCollapsed !== undefined ? controlledIsCollapsed : internalCollapsed;
  const toggleCollapse = () => {
    if (controlledSetIsCollapsed) {
      controlledSetIsCollapsed(!isCollapsed);
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  const handleSelect = (id: string) => {
    if (onSelectModule) onSelectModule(id);
    if (setActiveModule) setActiveModule(id);
    if (onClose) onClose();
  };

  const navGroups: NavGroup[] = [
    {
      groupName: 'Core Operations',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'daily-report', label: 'Daily Report', icon: ClipboardList, badge: 'New' },
      ],
    },
    {
      groupName: 'Catalog & Stock',
      items: [
        { id: 'products', label: 'Products', icon: Package },
        { id: 'categories', label: 'Categories', icon: Layers },
        { id: 'inventory', label: 'Finished Stock', icon: Boxes },
        { id: 'raw-materials', label: 'Raw Materials', icon: Leaf },
      ],
    },
    {
      groupName: 'Manufacturing',
      items: [
        { id: 'manufacturing', label: 'Production Batches', icon: Factory },
      ],
    },
    {
      groupName: 'Sales & Billing',
      items: [
        { id: 'orders', label: 'Sales Orders', icon: ShoppingBag },
        { id: 'dealers-customers', label: 'Dealers & Clients', icon: Users },
        { id: 'invoices', label: 'Tax Invoices', icon: FileText },
        { id: 'payments', label: 'Payment Receipts', icon: CreditCard },
      ],
    },
    {
      groupName: 'Purchases & Expenses',
      items: [
        { id: 'expenses', label: 'Expense Tracker', icon: Receipt },
        { id: 'purchases', label: 'Purchase Orders', icon: Truck },
        { id: 'suppliers', label: 'Suppliers Directory', icon: Building2 },
      ],
    },
    {
      groupName: 'Human Resources',
      items: [
        { id: 'employees', label: 'Employees Directory', icon: UserCheck },
        { id: 'attendance', label: 'Daily Attendance', icon: CalendarCheck },
        { id: 'salary', label: 'Salary & Payroll', icon: Wallet },
      ],
    },
    {
      groupName: 'Analytics & Tools',
      items: [
        { id: 'reports', label: 'Reports & Business P&L', icon: BarChart3 },
        { id: 'calendar', label: 'Calendar & Tasks', icon: Calendar },
        { id: 'backup', label: 'Backup & Restore', icon: HardDriveDownload, roles: ['Owner', 'Admin'] },
      ],
    },
    {
      groupName: 'System Administration',
      items: [
        { id: 'audit-logs', label: 'Audit Activity Logs', icon: History, roles: ['Owner', 'Admin', 'Manager'] },
        { id: 'settings', label: 'System Settings', icon: Settings, roles: ['Owner', 'Admin'] },
      ],
    },
  ];

  const sidebarContent = (
    <aside
      className={`relative flex flex-col h-full bg-[#23120C] text-[#F7EDDC] border-r border-[#3A1E14] transition-all duration-200 z-30 select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Logo Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-[#3A1E14] bg-[#1A0B06] shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B1E1E] to-[#D97706] flex items-center justify-center font-serif font-bold text-white shadow-md shrink-0 border border-[#D97706]/30">
            🫙
          </div>
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="font-serif font-bold text-base text-[#FFFDF9] tracking-tight leading-tight">Madhu's Pickles</span>
              <span className="text-[11px] text-[#D97706] font-semibold uppercase tracking-wider">Traditional ERP</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg bg-[#3A1E14] text-[#F7EDDC]/70 hover:text-white hover:bg-[#8B1E1E] transition-colors"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg bg-[#3A1E14] text-[#F7EDDC]/70 hover:text-white hover:bg-[#8B1E1E] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* User Info Bar */}
      {!isCollapsed && (
        <div className="px-4 py-3 bg-[#1A0B06]/60 border-b border-[#3A1E14] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[#8B1E1E] text-[#FFFDF9] flex items-center justify-center font-serif font-bold text-xs shrink-0 border border-[#D97706]/40">
              {user?.name?.charAt(0) || 'M'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-[#FFFDF9] truncate">{user?.name}</p>
              <div className="flex items-center gap-1 text-[10px] text-[#D97706] font-medium">
                <ShieldCheck className="w-3 h-3 text-[#A3E635]" />
                <span>{role}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 smooth-scroll">
        {navGroups.map((group, idx) => {
          const filteredItems = group.items.filter((item) => !item.roles || item.roles.includes(role));
          if (filteredItems.length === 0) return null;

          return (
            <div key={idx} className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#D97706]/80 font-serif">
                  {group.groupName}
                </div>
              )}

              {filteredItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 group relative ${
                      isActive
                        ? 'bg-gradient-to-r from-[#8B1E1E] to-[#A32626] text-[#FFFDF9] font-semibold border-l-4 border-[#D97706] shadow-xs'
                        : 'text-[#F7EDDC]/80 hover:text-white hover:bg-[#3A1E14]/80'
                    }`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D97706]' : 'text-[#D97706]/60 group-hover:text-[#D97706]'}`} />

                    {!isCollapsed && <span className="truncate flex-1 text-left">{item.label}</span>}

                    {!isCollapsed && item.badge && (
                      <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-md bg-[#D97706]/20 text-[#D97706] border border-[#D97706]/40">
                        {item.badge}
                      </span>
                    )}

                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-2.5 py-1 bg-[#1A0B06] text-white text-xs font-semibold rounded-md shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity border border-[#3A1E14]">
                        {item.label}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {!isCollapsed && (
        <div className="p-3 border-t border-[#3A1E14] text-[11px] text-[#D97706]/70 text-center bg-[#1A0B06] shrink-0 font-serif">
          <span>Madhu's Pickles • Craft & Heritage ERP</span>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile Drawer Sidebar */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/70 gpu-layer animate-fast-fade"
            onClick={onClose}
          />
          <div className="relative z-10 w-64 h-full bg-slate-900 gpu-layer animate-fast-fade">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
});

Sidebar.displayName = 'Sidebar';

