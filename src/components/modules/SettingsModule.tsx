import React, { useState, useEffect } from 'react';
import { Building, Database, Save, Download, Upload, ShieldCheck } from 'lucide-react';
import { SystemSettings } from '../../types/index';
import { useToast } from '../../context/ToastContext';

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-[#FFFDF9] border border-[#E8D7C3] rounded-2xl shadow-xs transition-shadow ${className}`}>
    {children}
  </div>
);

export const SettingsModule: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'company' | 'backup'>('company');
  const [settings, setSettings] = useState<SystemSettings | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => setSettings(data))
      .catch((e) => console.error(e));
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
          <h1 className="text-2xl md:text-3xl font-serif font-black text-[#8B1E1E]">System Settings</h1>
          <p className="text-xs text-[#2B1B12]/70 mt-1">Configure company profiles, FSSAI registration, tax defaults, and system backups.</p>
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

      {/* Tab 2: Backup & Restore */}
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
    </div>
  );
};
