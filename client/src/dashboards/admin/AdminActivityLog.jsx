import { useEffect, useState, useCallback } from 'react';
import { History, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import { SkeletonRow } from '../shared/Skeleton';

export default function AdminActivityLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/admin/activity-log', { params: { page, action: search || undefined } })
      .then(({ data }) => { setLogs(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load activity log'))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-navy-900">Activity Log</h1>
        <p className="text-sm text-navy-500 mt-1">A record of logins and sensitive actions across the platform — the real basis for security and login history.</p>
      </div>

      <div className="relative bg-white rounded-xl2 shadow-card p-4">
        <Search className="w-4 h-4 text-navy-400 absolute left-7 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter by action (e.g. login, product.delete)..." className="input-field pl-9" />
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Detail</th>
                <th className="px-4 py-3 font-semibold">When</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 8 }).map((_, i) => <tr key={i}><td colSpan={4}><SkeletonRow cols={4} /></td></tr>)}
              {!loading && logs.length === 0 && (
                <tr><td colSpan={4}><EmptyState icon={History} title="No activity recorded yet" /></td></tr>
              )}
              {!loading && logs.map((l) => (
                <tr key={l._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy-900">{l.actorEmail || 'System'}</p>
                    {l.actorRole && <p className="text-xs text-navy-400">{l.actorRole}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-navy-100 text-navy-600">{l.action}</span>
                  </td>
                  <td className="px-4 py-3 text-navy-600 text-xs">{l.message || '—'}</td>
                  <td className="px-4 py-3 text-navy-500 text-xs">{new Date(l.createdAt).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4"><Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} /></div>
      </div>
    </div>
  );
}
