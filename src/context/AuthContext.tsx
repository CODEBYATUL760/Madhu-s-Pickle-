import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types/index';

interface AuthContextType {
  user: User | null;
  role: Role;
  login: (email: string, role?: Role) => Promise<boolean>;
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
    // Default Owner user
    return {
      id: 'usr-1',
      name: 'Madhu Sudhan',
      email: 'owner@madhuspickle.com',
      role: 'Owner',
      status: 'Active',
      phone: '+91 98765 43210',
    };
  });

  const role: Role = user?.role || 'Owner';

  const login = async (email: string, targetRole?: Role): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role: targetRole }),
      });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        localStorage.setItem('madhu_erp_user', JSON.stringify(data.user));
        return true;
      }
    } catch (e) {
      console.error('Login error:', e);
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('madhu_erp_user');
  };

  const switchRole = (newRole: Role) => {
    if (!user) return;
    const roleMap: Record<Role, { name: string; email: string }> = {
      Owner: { name: 'Madhu Sudhan', email: 'owner@madhuspickle.com' },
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
