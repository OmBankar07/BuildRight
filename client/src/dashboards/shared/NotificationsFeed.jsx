import { useEffect, useState, useCallback } from 'react';
import { Bell, Package, Tag, ShieldCheck, Info, Trash2, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from './EmptyState';
import Pagination from './Pagination';
import { SkeletonRow } from './Skeleton';

const ICONS = { order: Package, promo: Tag, approval: ShieldCheck, system: Info };

const timeAgo = (date) => {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

// Shared, real notifications feed used by every dashboard — reads from
// GET /api/notifications so Supplier/Admin/Customer all show live data.
export default function NotificationsFeed() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });

  const load = useCallback((page = 1) => {
    setLoading(true);
    api
      .get('/notifications', { params: { page } })
      .then(({ data }) => { setItems(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load notifications'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(1); }, [load]);

  const markRead = async (n) => {
    if (n.read) return;
    setItems((prev) => prev.map((i) => (i._id === n._id ? { ...i, read: true } : i)));
    try {
      await api.patch(`/notifications/${n._id}/read`);
    } catch {
      /* non-critical — leave as read locally */
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((prev) => prev.map((i) => ({ ...i, read: true })));
      toast.success('All caught up');
    } catch {
      toast.error('Could not mark all as read');
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch {
      toast.error('Could not remove notification');
    }
  };

  const hasUnread = items.some((i) => !i.read);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-navy-900">Notifications</h1>
        {hasUnread && (
          <button onClick={markAllRead} className="text-xs font-semibold text-accent-500 hover:underline flex items-center gap-1.5">
            <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl2 shadow-card divide-y divide-navy-100">
        {loading && Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} cols={1} />)}
        {!loading && items.length === 0 && (
          <EmptyState icon={Bell} title="No notifications yet" description="Updates about orders and your account will appear here." />
        )}
        {!loading &&
          items.map((n) => {
            const Icon = ICONS[n.type] || Info;
            const content = (
              <>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-navy-900 text-sm">{n.title}</p>
                  {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-accent-500 shrink-0" />}
                </div>
                <p className="text-sm text-navy-500 mt-0.5">{n.message}</p>
                <p className="text-xs text-navy-400 mt-1">{timeAgo(n.createdAt)}</p>
              </>
            );
            return (
              <div key={n._id} onClick={() => markRead(n)} className={`flex items-start gap-4 p-5 group cursor-pointer ${!n.read ? 'bg-accent-50/30' : ''}`}>
                <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                {n.link ? (
                  <Link to={n.link} className="flex-1 min-w-0">{content}</Link>
                ) : (
                  <div className="flex-1 min-w-0">{content}</div>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); remove(n._id); }}
                  className="opacity-0 group-hover:opacity-100 text-navy-300 hover:text-red-500 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
      </div>
      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
    </div>
  );
}
