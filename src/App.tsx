import React, { useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, ShoppingBag, Boxes, BarChart3, Menu, ClipboardList } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { CommandPalette } from './components/common/CommandPalette';
import { AuthModule } from './components/modules/AuthModule';
import { DashboardModule } from './components/modules/DashboardModule';
import { ProductsModule } from './components/modules/ProductsModule';
import { CategoriesModule } from './components/modules/CategoriesModule';
import { InventoryModule } from './components/modules/InventoryModule';
import { RawMaterialsModule } from './components/modules/RawMaterialsModule';
import { ManufacturingModule } from './components/modules/ManufacturingModule';
import { OrdersModule } from './components/modules/OrdersModule';
import { DealersCustomersModule } from './components/modules/DealersCustomersModule';
import { InvoicesModule } from './components/modules/InvoicesModule';
import { PaymentsModule } from './components/modules/PaymentsModule';
import { ExpensesModule } from './components/modules/ExpensesModule';
import { EmployeesModule } from './components/modules/EmployeesModule';
import { DailyReportModule } from './components/modules/DailyReportModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { AuditLogsModule } from './components/modules/AuditLogsModule';
import { ReportsModule } from './components/modules/ReportsModule';

const MainAppContent: React.FC = () => {
  const { user } = useAuth();
  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Global Ctrl + K keydown shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavigate = useCallback((m: string) => {
    setActiveModule(m);
    setSidebarOpen(false);
  }, []);

  if (!user) {
    return <AuthModule />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule onNavigateModule={handleNavigate} />;
      case 'products':
        return <ProductsModule />;
      case 'categories':
        return <CategoriesModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'raw-materials':
        return <RawMaterialsModule />;
      case 'manufacturing':
        return <ManufacturingModule />;
      case 'orders':
        return <OrdersModule />;
      case 'dealers-customers':
      case 'dealers':
        return <DealersCustomersModule />;
      case 'invoices':
        return <InvoicesModule />;
      case 'payments':
        return <PaymentsModule />;
      case 'expenses':
        return <ExpensesModule />;
      case 'employees':
        return <EmployeesModule />;
      case 'daily-report':
        return <DailyReportModule />;
      case 'reports':
        return <ReportsModule />;
      case 'settings':
        return <SettingsModule />;
      case 'audit-logs':
      case 'logs':
        return <AuditLogsModule />;
      default:
        return <DashboardModule onNavigateModule={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8EE] text-[#2B1B12] font-sans flex relative">
      {/* Sidebar */}
      <Sidebar
        activeModule={activeModule}
        onSelectModule={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenMobileSidebar={() => setSidebarOpen(true)}
          onOpenCommandPalette={() => setCmdPaletteOpen(true)}
          onNavigateModule={handleNavigate}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-12 smooth-scroll">{renderModule()}</main>
      </div>

      {/* Touch-Friendly Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDF9] border-t border-[#E8D7C3] flex justify-around items-center h-16 shadow-brand-lg px-1">
        <button
          onClick={() => handleNavigate('dashboard')}
          className={`flex flex-col items-center justify-center w-full h-full text-[11px] font-serif font-bold transition-colors min-h-[44px] ${
            activeModule === 'dashboard' ? 'text-[#8B1E1E]' : 'text-[#2B1B12]/60 hover:text-[#8B1E1E]'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => handleNavigate('orders')}
          className={`flex flex-col items-center justify-center w-full h-full text-[11px] font-serif font-bold transition-colors min-h-[44px] ${
            activeModule === 'orders' ? 'text-[#8B1E1E]' : 'text-[#2B1B12]/60 hover:text-[#8B1E1E]'
          }`}
        >
          <ShoppingBag className="w-5 h-5 mb-0.5" />
          <span>Orders</span>
        </button>

        <button
          onClick={() => handleNavigate('inventory')}
          className={`flex flex-col items-center justify-center w-full h-full text-[11px] font-serif font-bold transition-colors min-h-[44px] ${
            activeModule === 'inventory' ? 'text-[#8B1E1E]' : 'text-[#2B1B12]/60 hover:text-[#8B1E1E]'
          }`}
        >
          <Boxes className="w-5 h-5 mb-0.5" />
          <span>Stock</span>
        </button>

        <button
          onClick={() => handleNavigate('reports')}
          className={`flex flex-col items-center justify-center w-full h-full text-[11px] font-serif font-bold transition-colors min-h-[44px] ${
            activeModule === 'reports' ? 'text-[#8B1E1E]' : 'text-[#2B1B12]/60 hover:text-[#8B1E1E]'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span>Reports</span>
        </button>

        <button
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center justify-center w-full h-full text-[11px] font-serif font-bold text-[#2B1B12]/60 hover:text-[#8B1E1E] transition-colors min-h-[44px]"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Command Palette */}
      <CommandPalette
        isOpen={cmdPaletteOpen}
        onClose={() => setCmdPaletteOpen(false)}
        onNavigate={handleNavigate}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <MainAppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

