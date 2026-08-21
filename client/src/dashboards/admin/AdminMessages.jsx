import { useEffect, useState, useCallback } from 'react';
import { MessageSquare, CheckCircle2, Trash2, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonCard } from '../shared/Skeleton';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/admin/contact-messages', { params: { page, resolved: filter || undefined } })
      .then(({ data }) => { setMessages(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load messages'))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => { load(1); }, [load]);

  const resolve = async (m) => {
    setBusyId(m._id);
    try {
      await api.patch(`/admin/contact-messages/${m._id}/resolve`);
      toast.success('Marked as resolved');
      load(meta.page);
    } catch {
      toast.error('Could not update message');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete._id);
    try {
      await api.delete(`/admin/contact-messages/${confirmDelete._id}`);
      toast.success('Message deleted');
      setConfirmDelete(null);
      load(meta.page);
    } catch {
      toast.error('Could not delete message');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-display font-bold text-navy-900">Contact Messages</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field sm:w-44">
          <option value="">All</option>
          <option value="false">Unresolved</option>
          <option value="true">Resolved</option>
        </select>
      </div>

      {loading && (
        <div className="grid sm:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      )}

      {!loading && messages.length === 0 && (
        <div className="bg-white rounded-xl2 shadow-card"><EmptyState icon={MessageSquare} title="No messages" description="Contact form submissions will appear here." /></div>
      )}

      {!loading && messages.length > 0 && (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m._id} className="bg-white rounded-xl2 shadow-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display font-semibold text-navy-900">{m.subject || 'General Inquiry'}</p>
                  <p className="text-xs text-navy-500 mt-0.5">{m.name} · {new Date(m.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${m.resolved ? 'bg-emerald-50 text-emerald-600' : 'bg-accent-50 text-accent-600'}`}>
                  {m.resolved ? 'resolved' : 'unresolved'}
                </span>
              </div>
              <p className="text-sm text-navy-600 mt-3">{m.message}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-navy-400">
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {m.email}</span>
                {m.phone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {m.phone}</span>}
              </div>
              <div className="flex gap-3 mt-4">
                {!m.resolved && (
                  <button disabled={busyId === m._id} onClick={() => resolve(m)} className="text-xs font-semibold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-lg flex items-center gap-1.5 disabled:opacity-60">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                  </button>
                )}
                <button onClick={() => setConfirmDelete(m)} className="text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete this message?"
        message="This contact message will be permanently removed."
        confirmLabel="Delete"
        loading={busyId === confirmDelete?._id}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
