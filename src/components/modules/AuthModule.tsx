import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, CheckCircle2, AlertCircle, KeyRound, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types/index';

export const AuthModule: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('owner@madhupickle.local');
  const [password, setPassword] = useState('Owner@123456');
  const [selectedRole, setSelectedRole] = useState<Role>('Owner');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const rolePresets: { role: Role; name: string; email: string; pass: string; desc: string }[] = [
    { role: 'Owner', name: 'Preet Nema', email: 'owner@madhupickle.local', pass: 'Owner@123456', desc: 'Full business overview, P&L, system controls' },
    { role: 'Admin', name: 'Rajesh Sharma', email: 'admin@madhuspickle.com', pass: 'admin123', desc: 'System configuration, user roles, backups' },
    { role: 'Manager', name: 'Suresh Kumar', email: 'manager@madhuspickle.com', pass: 'manager123', desc: 'Operations, orders, batch planning' },
    { role: 'Accountant', name: 'Priya Verma', email: 'accountant@madhuspickle.com', pass: 'accountant123', desc: 'Invoices, GST taxes, payments & expenses' },
    { role: 'Inventory Staff', name: 'Ramesh Babu', email: 'inventory@madhuspickle.com', pass: 'inventory123', desc: 'Raw materials stock, jar counts' },
    { role: 'Production Staff', name: 'Koteswara Rao', email: 'production@madhuspickle.com', pass: 'production123', desc: 'Pickle curing drums & batch logs' },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    const result = await login(email, password, selectedRole);
    setLoading(false);
    if (!result.success) {
      setErrorMessage(result.error || 'Authentication failed. Please check credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8EE] text-[#2B1B12] flex items-center justify-center p-4 md:p-6 relative overflow-hidden font-sans">
      {/* Decorative Traditional Andhra Background Accents */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#8B1E1E]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#D97706]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-4xl bg-[#FFFDF9] border border-[#E8D7C3] rounded-3xl shadow-brand-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 z-10">
        {/* Left Side Branding - Traditional Warm Aesthetic */}
        <div className="md:col-span-5 p-8 bg-gradient-to-br from-[#8B1E1E] via-[#5C1212] to-[#3B0B0B] text-white flex flex-col justify-between relative">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8EE]/15 text-[#F7EDDC] border border-[#FFF8EE]/20 text-xs font-serif font-bold tracking-wide mb-6">
              <ShieldCheck className="w-4 h-4 text-[#D97706]" /> Secure Enterprise Workstation
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[#D97706] text-[#2B1B12] font-serif font-black text-2xl flex items-center justify-center shadow-md shadow-black/20 border-2 border-[#FFF8EE]">
                MP
              </div>
              <div>
                <h1 className="text-2xl font-serif font-extrabold tracking-tight text-[#FFFDF9]">Madhu's Pickle</h1>
                <p className="text-xs text-[#D97706] font-serif font-bold uppercase tracking-wider">Internal ERP System</p>
              </div>
            </div>

            <p className="text-[#F7EDDC]/80 text-xs leading-relaxed mt-2">
              Authorized internal management software for traditional Andhra pickle recipes, curing batch tracking, GST wholesale billing, dealer ledgers, and financial accounting.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[#FFF8EE]/20 space-y-2.5 text-xs text-[#F7EDDC]/90">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>Bcrypt Password Protection & Rate-Limiting</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>Multi-Role Access Control (Admin, Sales, Accounts)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0" />
              <span>Auto Session Inactivity Timeout</span>
            </div>
          </div>
        </div>

        {/* Right Side Login Form & Role Quick-Select */}
        <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-center space-y-5 bg-[#FFFDF9]">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#8B1E1E]">Internal Staff Authentication</h2>
            <p className="text-xs text-[#2B1B12]/70 mt-1">Please enter your staff credentials or select a role preset</p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-[#8B1E1E]/10 border border-[#8B1E1E]/30 text-[#8B1E1E] text-xs font-semibold flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Quick Staff Role Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-serif font-bold uppercase tracking-wider text-[#8B1E1E] flex items-center justify-between">
              <span>Select Role Profile</span>
              <span className="text-[10px] text-[#2B1B12]/60 font-sans normal-case">(Click to quick fill demo credentials)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1 border border-[#E8D7C3] rounded-2xl bg-[#F7EDDC]/30 smooth-scroll">
              {rolePresets.map((preset) => (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => {
                    setSelectedRole(preset.role);
                    setEmail(preset.email);
                    setPassword(preset.pass);
                    setErrorMessage('');
                  }}
                  className={`p-2.5 rounded-xl text-left border text-xs transition-all flex flex-col justify-between ${
                    selectedRole === preset.role && email === preset.email
                      ? 'bg-[#8B1E1E] text-white border-[#8B1E1E] shadow-xs'
                      : 'bg-[#FFFDF9] border-[#E8D7C3] text-[#2B1B12] hover:bg-[#F7EDDC]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-bold truncate">{preset.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-serif font-bold shrink-0 ${
                        selectedRole === preset.role && email === preset.email
                          ? 'bg-[#D97706] text-[#2B1B12]'
                          : 'bg-[#D97706]/15 text-[#B45309]'
                      }`}
                    >
                      {preset.role}
                    </span>
                  </div>
                  <p className={`text-[10px] line-clamp-1 ${selectedRole === preset.role && email === preset.email ? 'text-white/80' : 'text-[#2B1B12]/60'}`}>
                    {preset.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3.5 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#2B1B12] mb-1">Email / Username</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8B1E1E] absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] text-xs font-medium text-[#2B1B12] focus:outline-none focus:border-[#8B1E1E] focus:ring-1 focus:ring-[#8B1E1E]"
                  placeholder="e.g. admin@madhuspickle.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2B1B12] mb-1">Password</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#8B1E1E] absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] text-xs font-medium text-[#2B1B12] focus:outline-none focus:border-[#8B1E1E] focus:ring-1 focus:ring-[#8B1E1E]"
                  placeholder="Enter secure staff password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-white font-serif font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-brand min-h-[44px]"
            >
              <span>{loading ? 'Verifying Workstation Credentials...' : `Log In to ${selectedRole} Dashboard`}</span>
              <ArrowRight className="w-4 h-4 text-[#D97706]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

