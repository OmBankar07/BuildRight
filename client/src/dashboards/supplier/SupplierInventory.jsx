import { useEffect, useState, useCallback } from 'react';
import { TrendingUp, AlertTriangle, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import { SkeletonRow } from '../shared/Skeleton';

// Products that have genuinely run out get their own "out of stock" signal
// via the status badge — bucketing them into "low stock" too would double
// up on the same warning and inflate the count. This threshold only flags
// items that still have stock, but not much of it.
const LOW_STOCK_THRESHOLD = 5;
const isLowStock = (p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD;

export default function SupplierInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api
      .get('/products/mine/list', { params: { page, limit: 20, q: search || undefined } })
      .then(({ data }) => {
        setProducts(data.data);
        setMeta(data.meta);
        setDrafts(Object.fromEntries(data.data.map((p) => [p._id, p.stock])));
      })
      .catch(() => toast.error('Could not load inventory'))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  const saveStock = async (id) => {
    const stock = Number(drafts[id]);
    if (Number.isNaN(stock) || stock < 0) {
      toast.error('Enter a valid stock quantity');
      return;
    }
    setSavingId(id);
    try {
      await api.patch(`/products/${id}/stock`, { stock });
      toast.success('Stock updated');
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update stock');
    } finally {
      setSavingId(null);
    }
  };

  const lowStockCount = products.filter(isLowStock).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-navy-900">Inventory</h1>
          {!loading && lowStockCount > 0 && (
            <p className="text-xs text-red-500 font-medium mt-1 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> {lowStockCount} product(s) low on stock
            </p>
          )}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-9" />
        </div>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold text-right">Update</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}><td colSpan={5}><SkeletonRow cols={5} /></td></tr>
              ))}
              {!loading && products.length === 0 && (
                <tr><td colSpan={5}><EmptyState icon={TrendingUp} title="No products to track" description="Add products first — their stock levels will appear here." /></td></tr>
              )}
              {!loading && products.map((p) => (
                <tr key={p._id} className={`border-b border-navy-50 last:border-0 ${isLowStock(p) ? 'bg-red-50/40' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-navy-900">{p.name}</p>
                    <p className="text-xs text-navy-400">{p.brand}</p>
                  </td>
                  <td className="px-4 py-3 text-navy-600">{p.category?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${p.status === 'active' ? 'bg-emerald-50 text-emerald-600' : p.status === 'out_of_stock' ? 'bg-red-50 text-red-500' : 'bg-navy-100 text-navy-500'}`}>
                      {p.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min="0"
                      value={drafts[p._id] ?? p.stock}
                      onChange={(e) => setDrafts((prev) => ({ ...prev, [p._id]: e.target.value }))}
                      className="w-24 border border-navy-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                    />
                    <span className="text-xs text-navy-400 ml-1">{p.unit}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      disabled={savingId === p._id || Number(drafts[p._id]) === p.stock}
                      onClick={() => saveStock(p._id)}
                      className="text-xs font-semibold text-white bg-accent-500 hover:bg-accent-600 disabled:opacity-40 px-3 py-1.5 rounded-lg"
                    >
                      {savingId === p._id ? 'Saving...' : 'Update'}
                    </button>
                  </td>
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
