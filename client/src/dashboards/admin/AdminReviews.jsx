import { useEffect, useState, useCallback } from 'react';
import { Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonRow } from '../shared/Skeleton';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/admin/reviews', { params: { page } })
      .then(({ data }) => { setReviews(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load reviews'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(1); }, [load]);

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/reviews/${confirmDelete._id}`);
      toast.success('Review deleted');
      setConfirmDelete(null);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete review');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Reviews</h1>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">On</th>
                <th className="px-4 py-3 font-semibold">Rating</th>
                <th className="px-4 py-3 font-semibold">Comment</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6}><SkeletonRow cols={6} /></td></tr>)}
              {!loading && reviews.length === 0 && (
                <tr><td colSpan={6}><EmptyState icon={Star} title="No reviews yet" /></td></tr>
              )}
              {!loading && reviews.map((r) => (
                <tr key={r._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3 font-medium text-navy-900">{r.customer?.name || 'Unknown'}</td>
                  <td className="px-4 py-3 text-navy-600 text-xs">{r.product?.name || r.supplier?.supplierProfile?.companyName || r.supplier?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1 text-accent-600 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-accent-500 text-accent-500" /> {r.rating}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-navy-600 max-w-xs truncate">{r.comment || '—'}</td>
                  <td className="px-4 py-3 text-navy-500 text-xs">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setConfirmDelete(r)} className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-red-500 hover:border-red-300">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4"><Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} /></div>
      </div>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete this review?"
        message="This will remove the review and recalculate the related ratings."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
