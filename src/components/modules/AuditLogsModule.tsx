import React, { useState, useEffect } from 'react';
import { ShieldCheck, Search } from 'lucide-react';
import { AuditLog } from '../../types/index';
import { ExportButton } from '../common/ExportButton';

export const AuditLogsModule: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/audit-logs')
      .then((r) => r.json())
      .then((data) => setLogs(data))
      .catch((e) => console.error(e));
  }, []);

  const filtered = logs.filter(
    (l) => l.userName.toLowerCase().includes(search.toLowerCase()) || l.action.toLowerCase().includes(search.toLowerCase()) || l.module.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-amber-500" /> Security Audit Logs & System Trail
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Immutable security ledger capturing all user actions, stock adjustments, invoice generation, and settings updates.</p>
        </div>

        <ExportButton data={logs} filename="Madhu_Pickle_ERP_Audit_Trail" />
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Action, User, or Module..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">User</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Module</th>
                <th className="p-3.5">Action Executed</th>
                <th className="p-3.5">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 font-mono text-[11px]">
                  <td className="p-3.5 text-slate-500">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{l.userName}</td>
                  <td className="p-3.5 text-amber-600 dark:text-amber-400 font-bold">{l.role}</td>
                  <td className="p-3.5 font-bold text-slate-700 dark:text-slate-300">{l.module}</td>
                  <td className="p-3.5 text-slate-800 dark:text-slate-200">{l.action}</td>
                  <td className="p-3.5 text-slate-400">{l.ipAddress || '192.168.1.45'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
