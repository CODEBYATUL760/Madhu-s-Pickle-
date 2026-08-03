import React from 'react';
import { Download, Printer, FileSpreadsheet } from 'lucide-react';

interface ExportButtonProps {
  data: any[];
  filename?: string;
  columns?: { key: string; label: string }[];
  title?: string;
}

export const ExportButton: React.FC<ExportButtonProps> = React.memo(({
  data,
  filename = 'Madhu_Pickle_ERP_Export',
  columns,
  title = 'Data Report',
}) => {
  const exportToCSV = () => {
    if (!data || data.length === 0) return;

    let headers: string[] = [];
    let keys: string[] = [];

    if (columns && columns.length > 0) {
      headers = columns.map((c) => c.label);
      keys = columns.map((c) => c.key);
    } else {
      keys = Object.keys(data[0]);
      headers = keys;
    }

    const csvRows = [];
    csvRows.push(headers.join(','));

    data.forEach((row) => {
      const values = keys.map((key) => {
        const val = row[key];
        const escaped = ('' + (val ?? '')).replace(/"/g, '""');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printReport = () => {
    window.print();
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={exportToCSV}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors shadow-xs"
        title="Export table to Excel / CSV"
      >
        <FileSpreadsheet className="w-3.5 h-3.5" />
        <span>Export Excel</span>
      </button>

      <button
        onClick={printReport}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-xs"
        title="Print or Save PDF"
      >
        <Printer className="w-3.5 h-3.5" />
        <span>Print PDF</span>
      </button>
    </div>
  );
});

ExportButton.displayName = 'ExportButton';

