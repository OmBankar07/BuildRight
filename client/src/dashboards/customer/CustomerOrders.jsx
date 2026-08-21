import { useEffect, useState, useCallback } from 'react';
import { Download, Star, Truck, PackageCheck, Clock, XCircle, Ban, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import { SkeletonCard } from '../shared/Skeleton';

const statusConfig = {
  placed: { color: 'bg-accent-50 text-accent-600', icon: Clock, label: 'Placed' },
  accepted: { color: 'bg-blue-50 text-blue-600', icon: Clock, label: 'Accepted' },
  dispatched: { color: 'bg-indigo-50 text-indigo-600', icon: Truck, label: 'Dispatched' },
  delivered: { color: 'bg-emerald-50 text-emerald-600', icon: PackageCheck, label: 'Delivered' },
  rejected: { color: 'bg-red-50 text-red-500', icon: XCircle, label: 'Rejected' },
  cancelled: { color: 'bg-navy-100 text-navy-500', icon: Ban, label: 'Cancelled' },
};

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [ratingModal, setRatingModal] = useState(null);
  const [ratings, setRatings] = useState({});
  const [submittedProducts, setSubmittedProducts] = useState(new Set());

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/orders/mine', { params: { page } })
      .then(({ data }) => { setOrders(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load your orders'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(1); }, [load]);

  const downloadInvoice = async (order) => {
    try {
      const res = await api.get(`/orders/${order._id}/invoice`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${order.orderNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Could not download invoice');
    }
  };

  const openRating = (order) => {
    setRatings(Object.fromEntries(order.items.map((i) => [i.product, 5])));
    setRatingModal(order);
  };

  const submitRating = async (item) => {
    try {
      await api.post('/reviews', {
        product: item.product,
        supplier: item.supplier,
        order: ratingModal._id,
        rating: ratings[item.product] || 5,
      });
      setSubmittedProducts((prev) => new Set(prev).add(item.product));
      toast.success(`Thanks for rating ${item.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit rating');
    }
  };

  const itemsSummary = (items) => (items.length === 1 ? items[0].name : `${items[0].name} + ${items.length - 1} more`);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">My Orders</h1>

      {loading && (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      )}

      {!loading && orders.length === 0 && (
        <div className="bg-white rounded-xl2 shadow-card">
          <EmptyState icon={ShoppingBag} title="No orders yet" description="Orders you place will show up here." />
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((o) => {
            const cfg = statusConfig[o.status] || statusConfig.placed;
            return (
              <div key={o._id} className="bg-white rounded-xl2 shadow-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${cfg.color}`}>
                    <cfg.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-navy-900 text-sm truncate">{itemsSummary(o.items)}</p>
                    <p className="text-xs text-navy-400 mt-0.5">#{o.orderNumber} · {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>{cfg.label}</span>
                  <p className="font-semibold text-navy-900 text-sm w-20 text-right">₹{o.total.toLocaleString('en-IN')}</p>
                  <button onClick={() => downloadInvoice(o)} className="p-2 rounded-lg bg-navy-50 text-navy-500 hover:text-accent-500" title="Download Invoice">
                    <Download className="w-4 h-4" />
                  </button>
                  {o.status === 'delivered' && (
                    <button onClick={() => openRating(o)} className="p-2 rounded-lg bg-navy-50 text-navy-500 hover:text-accent-500" title="Rate this order">
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />

      {ratingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl2 shadow-card-hover p-6 max-w-sm w-full max-h-[85vh] overflow-y-auto">
            <h3 className="font-display font-semibold text-navy-900 mb-1">Rate Order #{ratingModal.orderNumber}</h3>
            <p className="text-xs text-navy-500 mb-4">How was each product in this order?</p>
            <div className="space-y-4">
              {ratingModal.items.map((item) => (
                <div key={item.product} className="border border-navy-100 rounded-lg p-3">
                  <p className="text-sm font-medium text-navy-900 truncate">{item.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} type="button" onClick={() => setRatings((r) => ({ ...r, [item.product]: n }))}>
                          <Star className={`w-5 h-5 ${n <= (ratings[item.product] || 0) ? 'fill-accent-500 text-accent-500' : 'text-navy-200'}`} />
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => submitRating(item)}
                      disabled={submittedProducts.has(item.product)}
                      className="text-xs font-semibold text-white bg-accent-500 hover:bg-accent-600 disabled:opacity-40 px-3 py-1.5 rounded-lg"
                    >
                      {submittedProducts.has(item.product) ? 'Submitted' : 'Submit'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setRatingModal(null)} className="btn-outline-navy w-full justify-center !py-2.5 mt-5">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
