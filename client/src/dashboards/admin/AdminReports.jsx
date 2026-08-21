import { useState } from 'react';
import { Download, Users, ShoppingCart, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const REPORTS = [
  { key: 'users', label: 'Users Report', description: 'Every account — name, email, role, status, join date.', icon: Users, url: '/admin/export/users', filename: 'buildright-users.csv' },
  { key: 'orders', label: 'Orders Report', description: 'All orders with customer, total, and status.', icon: ShoppingCart, url: '/admin/export/orders', filename: 'buildright-orders.csv' },
];

export default function AdminReports() {
  const [downloading, setDownloading] = useState(null);

  const download = async (report) => {
    setDownloading(report.key);
    try {
      const res = await api.get(report.url, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = report.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`${report.label} downloaded`);
    } catch {
      toast.error('Could not generate report');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-navy-900">Reports</h1>
        <p className="text-sm text-navy-500 mt-1">Export platform data as CSV for offline analysis or record-keeping.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {REPORTS.map((r) => (
          <div key={r.key} className="bg-white rounded-xl2 shadow-card p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0">
                <r.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-display font-semibold text-navy-900">{r.label}</p>
                <p className="text-xs text-navy-500 mt-1">{r.description}</p>
              </div>
            </div>
            <button
              onClick={() => download(r)}
              disabled={downloading === r.key}
              className="shrink-0 w-9 h-9 rounded-lg border border-navy-200 flex items-center justify-center text-navy-500 hover:text-accent-500 hover:border-accent-300 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="bg-navy-50 border border-navy-100 rounded-xl2 p-4 flex items-start gap-3">
        <FileSpreadsheet className="w-5 h-5 text-navy-400 shrink-0 mt-0.5" />
        <p className="text-xs text-navy-500">
          Reports are generated fresh from the database each time you download, so they always reflect current data.
        </p>
      </div>
    </div>
  );
}
