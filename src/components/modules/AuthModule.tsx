import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types/index';

export const AuthModule: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('owner@madhuspickle.com');
  const [selectedRole, setSelectedRole] = useState<Role>('Owner');
  const [loading, setLoading] = useState(false);

  const rolePresets: { role: Role; name: string; email: string; desc: string }[] = [
    { role: 'Owner', name: 'Madhu Sudhan', email: 'owner@madhuspickle.com', desc: 'Full business overview, P&L, system controls' },
    { role: 'Admin', name: 'Rajesh Sharma', email: 'admin@madhuspickle.com', desc: 'System configuration, user roles, backups' },
    { role: 'Manager', name: 'Suresh Kumar', email: 'manager@madhuspickle.com', desc: 'Operations, orders, batch planning' },
    { role: 'Accountant', name: 'Priya Verma', email: 'accountant@madhuspickle.com', desc: 'Invoices, GST taxes, payments & expenses' },
    { role: 'Inventory Staff', name: 'Ramesh Babu', email: 'inventory@madhuspickle.com', desc: 'Raw materials stock, jar counts' },
    { role: 'Production Staff', name: 'Koteswara Rao', email: 'production@madhuspickle.com', desc: 'Pickle curing drums & batch logs' },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await login(email, selectedRole);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 z-10">
        {/* Left Side Branding */}
        <div className="p-8 md:p-10 bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950/40 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold uppercase tracking-wider mb-6">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Private Enterprise System
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center font-extrabold text-2xl text-slate-950 shadow-lg shadow-amber-500/20">
                MP
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">Madhu's Pickle</h1>
                <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Enterprise ERP v2.5</p>
              </div>
            </div>

            <p className="text-slate-400 text-sm leading-relaxed mt-4">
              End-to-end management portal for traditional Andhra pickle production, raw material inventory, batch curing, wholesale dealer billing, and daily reporting.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Role-Based Access Control (RBAC)
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Automated GST Tax & Invoicing
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Daily Operational Report Module
            </div>
          </div>
        </div>

        {/* Right Side Login Form & Preset Roles */}
        <div className="p-8 md:p-10 flex flex-col justify-center space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white">Sign In to Workstation</h2>
            <p className="text-xs text-slate-400 mt-1">Select a role preset or enter credentials</p>
          </div>

          {/* Role Presets Cards */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Role Profile</label>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {rolePresets.map((preset) => (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(preset.role);
                    setEmail(preset.email);
                  }}
                  className={`w-full p-2.5 rounded-xl text-left border text-xs transition-all flex items-start justify-between ${
                    selectedRole === preset.role
                      ? 'bg-amber-500/10 border-amber-500/60 text-white'
                      : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-2 text-slate-100">
                      <span>{preset.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-semibold">{preset.role}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{preset.desc}</p>
                  </div>
                  {selectedRole === preset.role && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">User Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            >
              <span>{loading ? 'Authenticating...' : `Sign In as ${selectedRole}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
