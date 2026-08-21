import { useEffect, useState, useCallback } from 'react';
import { ShoppingCart, Download, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonRow } from '../shared/Skeleton';

const statusBadge = {
  placed: 'bg-accent-50 text-accent-600',
  accepted: 'bg-blue-50 text-blue-600',
  dispatched: 'bg-indigo-50 text-indigo-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  rejected: 'bg-red-50 text-red-500',
  cancelled: 'bg-navy-100 text-navy-500',
};

const CANCELLABLE = ['placed', 'accepted', 'dispatched'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(null);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/admin/orders', { params: { page, status: status || undefined } })
      .then(({ data }) => { setOrders(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => { load(1); }, [load]);

  const cancelOrder = async () => {
    if (!confirmCancel) return;
    setBusyId(confirmCancel._id);
    try {
      await api.patch(`/orders/${confirmCancel._id}/status`, { status: 'cancelled', note: 'Cancelled by admin' });
      toast.success('Order cancelled');
      setConfirmCancel(null);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    } finally {
      setBusyId(null);
    }
  };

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-display font-bold text-navy-900">Orders</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field sm:w-44">
          <option value="">All Status</option>
          {Object.keys(statusBadge).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Order #</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Payment</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={7}><SkeletonRow cols={7} /></td></tr>)}
              {!loading && orders.length === 0 && (
                <tr><td colSpan={7}><EmptyState icon={ShoppingCart} title="No orders found" /></td></tr>
              )}
              {!loading && orders.map((o) => (
                <tr key={o._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3 font-medium text-navy-900">#{o.orderNumber}</td>
                  <td className="px-4 py-3 text-navy-600 text-xs">{o.customer?.name}<br /><span className="text-navy-400">{o.customer?.email}</span></td>
                  <td className="px-4 py-3 font-semibold text-navy-900">₹{o.total.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-xs text-navy-500">{o.paymentMethod?.toUpperCase()} · {o.paymentStatus}</td>
                  <td className="px-4 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${statusBadge[o.status]}`}>{o.status}</span></td>
                  <td className="px-4 py-3 text-navy-500 text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => downloadInvoice(o)} title="Download invoice" className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-accent-500 hover:border-accent-300">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      {CANCELLABLE.includes(o.status) && (
                        <button onClick={() => setConfirmCancel(o)} title="Cancel order" className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-red-500 hover:border-red-300">
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4"><Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} /></div>
      </div>

      <ConfirmDialog
        open={!!confirmCancel}
        title="Cancel this order?"
        message={`Order #${confirmCancel?.orderNumber} will be cancelled and stock restored. The customer will be notified.`}
        confirmLabel="Cancel Order"
        loading={busyId === confirmCancel?._id}
        onConfirm={cancelOrder}
        onCancel={() => setConfirmCancel(null)}
      />
    </div>
  );
}
