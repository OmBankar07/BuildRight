import { useEffect, useState, useCallback } from 'react';
import { Search, Package, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonRow } from '../shared/Skeleton';

const STATUS_OPTIONS = ['active', 'inactive', 'out_of_stock'];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/admin/products', { params: { page, q: search || undefined, status: status || undefined } })
      .then(({ data }) => { setProducts(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load products'))
      .finally(() => setLoading(false));
  }, [search, status]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  const changeStatus = async (p, newStatus) => {
    setBusyId(p._id);
    try {
      await api.patch(`/admin/products/${p._id}/status`, { status: newStatus });
      toast.success('Product status updated');
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete._id);
    try {
      await api.delete(`/admin/products/${confirmDelete._id}`);
      toast.success('Product deleted');
      setConfirmDelete(null);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete product');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Products</h1>

      <div className="flex flex-col sm:flex-row gap-3 bg-white rounded-xl2 shadow-card p-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-9" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field sm:w-44">
          <option value="">All Status</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Supplier</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={6}><SkeletonRow cols={6} /></td></tr>)}
              {!loading && products.length === 0 && (
                <tr><td colSpan={6}><EmptyState icon={Package} title="No products found" /></td></tr>
              )}
              {!loading && products.map((p) => (
                <tr key={p._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-navy-50 overflow-hidden shrink-0">
                        {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                      </div>
                      <p className="font-medium text-navy-900 truncate max-w-[180px]">{p.name}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-navy-600 text-xs">{p.supplier?.supplierProfile?.companyName || p.supplier?.name || '—'}</td>
                  <td className="px-4 py-3 text-navy-600">{p.category?.name || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">₹{p.price}</td>
                  <td className="px-4 py-3">
                    <select
                      value={p.status}
                      disabled={busyId === p._id}
                      onChange={(e) => changeStatus(p, e.target.value)}
                      className="text-xs border border-navy-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent-500"
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setConfirmDelete(p)} className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-red-500 hover:border-red-300">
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
        title="Delete this product?"
        message={`"${confirmDelete?.name}" will be permanently removed from the platform.`}
        confirmLabel="Delete"
        loading={busyId === confirmDelete?._id}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
