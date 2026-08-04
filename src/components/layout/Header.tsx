import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  ShieldAlert,
  LogOut,
  ClipboardList,
  ShoppingBag,
  Factory,
  ChevronDown,
  Check,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types/index';

interface HeaderProps {
  onOpenMobileSidebar?: () => void;
  onOpenCommandPalette?: () => void;
  onNavigateModule?: (module: string) => void;
  onNavigate?: (module: string) => void;
  darkMode?: boolean;
  setDarkMode?: (d: boolean) => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({
  onOpenMobileSidebar,
  onOpenCommandPalette,
  onNavigateModule,
  onNavigate,
  darkMode = false,
  setDarkMode,
}) => {
  const { role, switchRole, logout } = useAuth();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const handleNav = (mod: string) => {
    if (onNavigateModule) onNavigateModule(mod);
    if (onNavigate) onNavigate(mod);
  };

  useEffect(() => {
    fetch('/api/notifications')
      .then((r) => r.json())
      .then((data) => setNotifications(data))
      .catch((e) => console.error(e));
  }, []);

  const roles: Role[] = ['Owner', 'Admin', 'Manager', 'Accountant', 'Inventory Staff', 'Production Staff'];
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 bg-[#FFF8EE] border-b border-[#E8D7C3] px-4 sm:px-6 flex items-center justify-between z-20 shrink-0 sticky top-0 shadow-brand">
      {/* Left: Mobile Sidebar Button & Command Palette Search Bar */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        {onOpenMobileSidebar && (
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-[#2B1B12] hover:bg-[#F7EDDC] transition-colors"
            title="Open Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#F7EDDC] text-[#2B1B12]/70 hover:bg-[#E8D7C3] transition-colors text-xs font-medium border border-[#E8D7C3]"
        >
          <Search className="w-4 h-4 text-[#8B1E1E] shrink-0" />
          <span className="flex-1 text-left truncate">Search pickle products, spice inventory, dealers, production batches...</span>
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-[#8B1E1E] bg-[#FFFDF9] border border-[#D97706]/40 rounded-md shadow-2xs">
            Ctrl + K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Actions Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowQuickMenu(!showQuickMenu)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-[#FFFDF9] font-bold text-xs transition-colors shadow-xs border border-[#D97706]/40"
          >
            <Plus className="w-4 h-4 text-[#D97706]" />
            <span className="hidden sm:inline">Quick Entry</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#D97706]" />
          </button>

          {showQuickMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#FFFDF9] rounded-xl shadow-brand-lg border border-[#E8D7C3] py-2 z-50 text-xs gpu-layer animate-fast-fade">
              <div className="px-3 py-1.5 text-[10px] font-bold text-[#8B1E1E] font-serif uppercase tracking-wider border-b border-[#E8D7C3]">Fast Creation</div>
              <button
                onClick={() => {
                  handleNav('daily-report');
                  setShowQuickMenu(false);
                }}
                className="w-full px-3 py-2 text-left hover:bg-[#FFF8EE] flex items-center gap-2.5 text-[#2B1B12]"
              >
                <ClipboardList className="w-4 h-4 text-[#D97706]" />
                <span className="font-medium">Submit Daily Report</span>
              </button>
              <button
                onClick={() => {
                  handleNav('orders');
                  setShowQuickMenu(false);
                }}
                className="w-full px-3 py-2 text-left hover:bg-[#FFF8EE] flex items-center gap-2.5 text-[#2B1B12]"
              >
                <ShoppingBag className="w-4 h-4 text-[#8B1E1E]" />
                <span className="font-medium">Create Sales Order</span>
              </button>
              <button
                onClick={() => {
                  handleNav('manufacturing');
                  setShowQuickMenu(false);
                }}
                className="w-full px-3 py-2 text-left hover:bg-[#FFF8EE] flex items-center gap-2.5 text-[#2B1B12]"
              >
                <Factory className="w-4 h-4 text-[#556B2F]" />
                <span className="font-medium">Start Batch Production</span>
              </button>
            </div>
          )}
        </div>

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E8D7C3] bg-[#F7EDDC] text-xs font-semibold text-[#2B1B12] hover:bg-[#E8D7C3] transition-colors"
            title="Switch User Role View"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#8B1E1E]" />
            <span className="hidden md:inline font-serif">Role: {role}</span>
            <ChevronDown className="w-3 h-3 text-[#2B1B12]/60" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-[#FFFDF9] rounded-xl shadow-brand-lg border border-[#E8D7C3] py-2 z-50 text-xs gpu-layer animate-fast-fade">
              <div className="px-3 py-1.5 text-[10px] font-bold text-[#8B1E1E] font-serif uppercase tracking-wider border-b border-[#E8D7C3]">
                Switch Role Evaluation
              </div>
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    switchRole(r);
                    setShowRoleMenu(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-[#FFF8EE] flex items-center justify-between text-[#2B1B12]"
                >
                  <span className="font-medium">{r}</span>
                  {role === r && <Check className="w-4 h-4 text-[#8B1E1E]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2 rounded-xl text-[#2B1B12] hover:bg-[#F7EDDC] transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5 text-[#8B1E1E]" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#8B1E1E] ring-2 ring-[#FFF8EE]" />
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-[#FFFDF9] rounded-xl shadow-brand-lg border border-[#E8D7C3] py-2 z-50 text-xs gpu-layer animate-fast-fade">
              <div className="px-4 py-2 flex items-center justify-between border-b border-[#E8D7C3]">
                <span className="font-serif font-bold text-[#8B1E1E]">Notifications</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D97706]/15 text-[#B45309] font-bold border border-[#D97706]/30">
                  {unreadCount} new
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#E8D7C3] smooth-scroll">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-[#2B1B12]/60">No active notifications</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="p-3 hover:bg-[#FFF8EE] transition-colors">
                      <p className="font-semibold text-[#8B1E1E]">{n.title}</p>
                      <p className="text-[#2B1B12]/80 mt-0.5">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        {setDarkMode && (
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl text-[#2B1B12] hover:bg-[#F7EDDC] transition-colors"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-5 h-5 text-[#D97706]" /> : <Moon className="w-5 h-5 text-[#8B1E1E]" />}
          </button>
        )}

        {/* Logout */}
        <button
          onClick={logout}
          className="p-2 rounded-xl text-[#2B1B12]/60 hover:text-[#8B1E1E] hover:bg-[#8B1E1E]/10 transition-colors ml-1"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
});

Header.displayName = 'Header';

