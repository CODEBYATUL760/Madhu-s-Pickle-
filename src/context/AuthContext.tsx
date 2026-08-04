import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types/index';

export interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  role: Role;
  login: (email: string, password?: string, targetRole?: Role) => Promise<LoginResult>;
  logout: () => void;
  switchRole: (newRole: Role) => void;
  hasPermission: (requiredRoles: Role[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('madhu_erp_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    // Strict security requirement: default to null so login screen is shown
    return null;
  });

  const role: Role = user?.role || 'Owner';

  // Inactivity auto-logout timer (30 minutes of no user interaction)
  useEffect(() => {
    if (!user) return;

    let timeoutId: NodeJS.Timeout;
    const INACTIVITY_LIMIT = 30 * 60 * 1000; // 30 minutes

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        console.log('Session expired due to inactivity.');
        logout();
      }, INACTIVITY_LIMIT);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [user]);

  const login = async (email: string, password?: string, targetRole?: Role): Promise<LoginResult> => {
    try {
      const baseUrl = ((import.meta as any).env?.VITE_API_URL as string) || '';
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: targetRole }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        localStorage.setItem('madhu_erp_user', JSON.stringify(data.user));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Invalid credentials' };
      }
    } catch (e: any) {
      console.error('Login error:', e);
      return { success: false, error: 'Network error or server unavailable' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('madhu_erp_user');
  };

  const switchRole = (newRole: Role) => {
    if (!user) return;
    const roleMap: Record<Role, { name: string; email: string }> = {
      Owner: { name: 'Preet Nema', email: 'owner@madhupickle.local' },
      Admin: { name: 'Rajesh Sharma', email: 'admin@madhuspickle.com' },
      Manager: { name: 'Suresh Kumar', email: 'manager@madhuspickle.com' },
      Accountant: { name: 'Priya Verma', email: 'accountant@madhuspickle.com' },
      'Inventory Staff': { name: 'Ramesh Babu', email: 'inventory@madhuspickle.com' },
      'Production Staff': { name: 'Koteswara Rao', email: 'production@madhuspickle.com' },
    };

    const updated = {
      ...user,
      role: newRole,
      name: roleMap[newRole].name,
      email: roleMap[newRole].email,
    };
    setUser(updated);
    localStorage.setItem('madhu_erp_user', JSON.stringify(updated));
  };

  const hasPermission = (requiredRoles: Role[]): boolean => {
    if (!user) return false;
    if (user.role === 'Owner' || user.role === 'Admin') return true; // Owner & Admin have access to all
    return requiredRoles.includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ user, role, login, logout, switchRole, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
