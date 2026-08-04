import React, { useState, useEffect } from 'react';
import { Settings, Shield, Building, Database, Save, Users, UserPlus, KeyRound, Download, Upload, Trash2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { SystemSettings, User, Role } from '../../types/index';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-[#FFFDF9] border border-[#E8D7C3] rounded-2xl shadow-xs transition-shadow ${className}`}>
    {children}
  </div>
);

export const SettingsModule: React.FC = () => {
  const { showToast } = useToast();
  const { user, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState<'company' | 'users' | 'backup'>('company');
  const [settings, setSettings] = useState<SystemSettings | null>(null);

  // User Management State
  const [usersList, setUsersList] = useState<User[]>([]);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<Role>('Sales Staff' as Role);
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPass, setNewUserPass] = useState('');

  // Password / Credentials change state for current user
  const [changeName, setChangeName] = useState(user?.name || '');
  const [changeEmail, setChangeEmail] = useState(user?.email || '');
  const [changePass, setChangePass] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/auth/users');
      const data = await res.json();
      setUsersList(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => setSettings(data))
      .catch((e) => console.error(e));

    fetchUsers();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    showToast('Company master & system parameters saved', 'success');
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;

    try {
      const res = await fetch('/api/auth/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          role: newUserRole,
          phone: newUserPhone,
          password: newUserPass || 'pickle123',
          status: 'Active',
        }),
      });
      if (res.ok) {
        showToast(`Created user account for ${newUserName}`, 'success');
        setShowAddUserModal(false);
        setNewUserName('');
        setNewUserEmail('');
        setNewUserPass('');
        fetchUsers();
      }
    } catch (e) {
      showToast('Failed to create user', 'error');
    }
  };

  const handleToggleUserStatus = async (targetUser: User) => {
    const newStatus = targetUser.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await fetch(`/api/auth/users/${targetUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      showToast(`Account ${targetUser.name} set to ${newStatus}`, 'info');
      fetchUsers();
    } catch (e) {
      showToast('Error updating status', 'error');
    }
  };

  const handleDeleteUser = async (targetId: string) => {
    if (!window.confirm('Are you sure you want to delete this staff user account?')) return;
    try {
      const res = await fetch(`/api/auth/users/${targetId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('User deleted successfully', 'success');
        fetchUsers();
      } else {
        showToast(data.error || 'Failed to delete user', 'error');
      }
    } catch (e) {
      showToast('Error deleting user', 'error');
    }
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      const res = await fetch('/api/auth/change-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          newName: changeName,
          newEmail: changeEmail,
          newPassword: changePass,
        }),
      });
      if (res.ok) {
        showToast('Credentials updated successfully. Please re-login if password changed.', 'success');
        setChangePass('');
      }
    } catch (e) {
      showToast('Failed to update credentials', 'error');
    }
  };

  const handleExportBackup = () => {
    window.open('/api/backup/export', '_blank');
  };

  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const json = JSON.parse(evt.target?.result as string);
        const res = await fetch('/api/backup/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(json),
        });
        if (res.ok) {
          showToast('Database backup restored successfully!', 'success');
          setTimeout(() => window.location.reload(), 1000);
        } else {
          showToast('Invalid backup JSON structure', 'error');
        }
      } catch (err) {
        showToast('Failed to parse backup JSON file', 'error');
      }
    };
    reader.readAsText(file);
  };

  if (!settings) return null;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto text-[#2B1B12]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#E8D7C3]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D97706]/15 text-[#B45309] border border-[#D97706]/30 text-xs font-serif font-bold mb-2">
            <ShieldCheck className="w-4 h-4 text-[#8B1E1E]" /> Master Configuration
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-black text-[#8B1E1E]">System Settings & User Security</h1>
          <p className="text-xs text-[#2B1B12]/70 mt-1">Configure company profiles, staff accounts, password controls, and system backups.</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-[#E8D7C3] pb-1 overflow-x-auto smooth-scroll">
        <button
          onClick={() => setActiveTab('company')}
          className={`px-4 py-2.5 rounded-xl font-serif font-bold text-xs flex items-center gap-2 transition-all min-h-[40px] ${
            activeTab === 'company'
              ? 'bg-[#8B1E1E] text-white shadow-brand'
              : 'bg-[#FFFDF9] text-[#2B1B12] hover:bg-[#F7EDDC] border border-[#E8D7C3]'
          }`}
        >
          <Building className="w-4 h-4 text-[#D97706]" />
          <span>Company & GST Master</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 rounded-xl font-serif font-bold text-xs flex items-center gap-2 transition-all min-h-[40px] ${
            activeTab === 'users'
              ? 'bg-[#8B1E1E] text-white shadow-brand'
              : 'bg-[#FFFDF9] text-[#2B1B12] hover:bg-[#F7EDDC] border border-[#E8D7C3]'
          }`}
        >
          <Users className="w-4 h-4 text-[#D97706]" />
          <span>User Management & Password Reset</span>
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`px-4 py-2.5 rounded-xl font-serif font-bold text-xs flex items-center gap-2 transition-all min-h-[40px] ${
            activeTab === 'backup'
              ? 'bg-[#8B1E1E] text-white shadow-brand'
              : 'bg-[#FFFDF9] text-[#2B1B12] hover:bg-[#F7EDDC] border border-[#E8D7C3]'
          }`}
        >
          <Database className="w-4 h-4 text-[#D97706]" />
          <span>Database Backup & Restore</span>
        </button>
      </div>

      {/* Tab 1: Company Profile */}
      {activeTab === 'company' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-[#8B1E1E] flex items-center gap-2">
              <Building className="w-4 h-4 text-[#D97706]" /> Company Registration & FSSAI Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Company Name</label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">GSTIN Number</label>
                <input
                  type="text"
                  value={settings.gstin}
                  onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-mono font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">FSSAI License #</label>
                <input
                  type="text"
                  value={settings.fssaiLicenseNo || ''}
                  onChange={(e) => setSettings({ ...settings, fssaiLicenseNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-mono font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Official Phone</label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-semibold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Official Email</label>
                <input
                  type="text"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-semibold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Default Pickle GST Rate (%)</label>
                <input
                  type="number"
                  value={settings.defaultTaxRate}
                  onChange={(e) => setSettings({ ...settings, defaultTaxRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <h2 className="text-sm font-serif font-bold uppercase tracking-wider text-[#8B1E1E] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#D97706]" /> Banking & UPI Payment Gateway Defaults
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Bank Name</label>
                <input
                  type="text"
                  value={settings.bankName}
                  onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Account Number</label>
                <input
                  type="text"
                  value={settings.accountNumber || ''}
                  onChange={(e) => setSettings({ ...settings, accountNumber: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-mono font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">IFSC Code</label>
                <input
                  type="text"
                  value={settings.ifscCode || ''}
                  onChange={(e) => setSettings({ ...settings, ifscCode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-mono font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Business UPI ID</label>
                <input
                  type="text"
                  value={settings.upiId}
                  onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-mono font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] font-serif font-bold text-white shadow-brand flex items-center gap-2"
            >
              <Save className="w-4 h-4 text-[#D97706]" /> Save Company Master
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: User Management & Passwords */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Change Current Staff Credentials */}
          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <h3 className="text-sm font-serif font-bold uppercase tracking-wider text-[#8B1E1E] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#D97706]" /> Change Active Admin / User Credentials
            </h3>

            <form onSubmit={handleChangeCredentials} className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Staff Name</label>
                <input
                  type="text"
                  value={changeName}
                  onChange={(e) => setChangeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Email / Username</label>
                <input
                  type="email"
                  value={changeEmail}
                  onChange={(e) => setChangeEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-bold outline-none focus:border-[#8B1E1E]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">New Secure Password</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={changePass}
                    onChange={(e) => setChangePass(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7C3] font-bold outline-none focus:border-[#8B1E1E]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-white font-serif font-bold text-xs shrink-0"
                  >
                    Update
                  </button>
                </div>
              </div>
            </form>
          </Card>

          {/* All Users Directory Table */}
          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-serif font-bold text-[#8B1E1E]">Authorized Staff User Accounts</h3>
                <p className="text-xs text-[#2B1B12]/70">Manage roles, enable/disable access, and reset passwords.</p>
              </div>

              {hasPermission(['Owner', 'Admin']) && (
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="px-4 py-2 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-white font-serif font-bold text-xs flex items-center gap-2 shadow-brand"
                >
                  <UserPlus className="w-4 h-4 text-[#D97706]" /> Add New User
                </button>
              )}
            </div>

            <div className="overflow-x-auto smooth-scroll">
              <table className="w-full text-xs text-left text-[#2B1B12] divide-y divide-[#E8D7C3]">
                <thead className="bg-[#F7EDDC] font-serif font-bold text-[#8B1E1E]">
                  <tr>
                    <th className="p-3">User Name</th>
                    <th className="p-3">Email / Login</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D7C3]/60">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-[#F7EDDC]/30">
                      <td className="p-3 font-bold">{u.name}</td>
                      <td className="p-3 font-mono">{u.email}</td>
                      <td className="p-3">
                        <Badge variant={u.role === 'Owner' || u.role === 'Admin' ? 'danger' : 'amber'}>{u.role}</Badge>
                      </td>
                      <td className="p-3">{u.phone || '-'}</td>
                      <td className="p-3">
                        <Badge variant={u.status === 'Active' ? 'success' : 'neutral'}>{u.status}</Badge>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button
                          onClick={() => handleToggleUserStatus(u)}
                          className="px-2.5 py-1 rounded-lg bg-[#F7EDDC] hover:bg-[#E8D7C3] text-[#2B1B12] font-semibold text-[11px]"
                        >
                          {u.status === 'Active' ? 'Disable' : 'Enable'}
                        </button>
                        {u.role !== 'Owner' && (
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1 text-[#8B1E1E] hover:bg-[#8B1E1E]/10 rounded-lg"
                            title="Delete User Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Tab 3: Backup & Restore */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E] flex items-center gap-2">
              <Download className="w-5 h-5 text-[#D97706]" /> Export Full Database Backup
            </h3>
            <p className="text-xs text-[#2B1B12]/80 leading-relaxed">
              Downloads a complete JSON archive of all pickle products, curing batches, customer ledgers, GST invoices, and activity logs for offline safety or server migration.
            </p>
            <button
              onClick={handleExportBackup}
              className="px-5 py-2.5 rounded-xl bg-[#8B1E1E] hover:bg-[#5C1212] text-white font-serif font-bold text-xs flex items-center gap-2 shadow-brand"
            >
              <Download className="w-4 h-4 text-[#D97706]" /> Download Backup JSON
            </button>
          </Card>

          <Card className="p-6 bg-[#FFFDF9] border-[#E8D7C3] space-y-4">
            <h3 className="text-base font-serif font-bold text-[#8B1E1E] flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#D97706]" /> Restore System Database
            </h3>
            <p className="text-xs text-[#2B1B12]/80 leading-relaxed">
              Upload a previously exported Madhu's Pickle JSON backup file to restore system state.
            </p>
            <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-serif font-bold text-xs cursor-pointer shadow-xs">
              <Upload className="w-4 h-4" />
              <span>Upload Restore File</span>
              <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
            </label>
          </Card>
        </div>
      )}

      {/* Modal: Add User */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B12]/60 gpu-layer">
          <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E8D7C3] rounded-2xl p-6 shadow-brand-lg space-y-4">
            <h3 className="text-lg font-serif font-bold text-[#8B1E1E]">Add New Staff User</h3>

            <form onSubmit={handleAddUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Full Name</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D7C3] font-semibold outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Email / Login Username</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D7C3] font-semibold outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">User Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as Role)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D7C3] font-bold outline-none"
                >
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                  <option value="Sales Staff">Sales Staff</option>
                  <option value="Accountant">Accountant</option>
                  <option value="Inventory Staff">Inventory Staff</option>
                  <option value="Production Staff">Production Staff</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D7C3] font-semibold outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#2B1B12] mb-1">Initial Password</label>
                <input
                  type="password"
                  value={newUserPass}
                  onChange={(e) => setNewUserPass(e.target.value)}
                  placeholder="e.g. pickle123"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8D7C3] font-semibold outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F7EDDC] font-medium text-[#2B1B12]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#8B1E1E] text-white font-serif font-bold"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

