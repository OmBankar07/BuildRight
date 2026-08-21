import { useEffect, useState, useCallback } from 'react';
import { Truck, MapPin, Phone, Check, X as XIcon, PackageCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonCard } from '../shared/Skeleton';

const TABS = [
  { value: '', label: 'All' },
  { value: 'placed', label: 'New' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'rejected', label: 'Rejected' },
];

const statusBadge = {
  placed: 'bg-accent-50 text-accent-600',
  accepted: 'bg-blue-50 text-blue-600',
  dispatched: 'bg-indigo-50 text-indigo-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  rejected: 'bg-red-50 text-red-500',
  cancelled: 'bg-navy-100 text-navy-500',
};

export default function SupplierOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('');
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [confirmReject, setConfirmReject] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api
      .get('/orders/supplier/mine', { params: { page, status: tab || undefined } })
      .then(({ data }) => { setOrders(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load orders'))
      .finally(() => setLoading(false));
  }, [tab]);

  useEffect(() => { load(1); }, [load]);

  const updateStatus = async (order, status, note) => {
    setBusyId(order._id);
    try {
      await api.patch(`/orders/${order._id}/status`, { status, note });
      toast.success(`Order marked as ${status}`);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update order');
    } finally {
      setBusyId(null);
      setConfirmReject(null);
    }
  };

  const supplierTotal = (order) => order.items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Orders</h1>

      <div className="flex flex-wrap gap-2 bg-white rounded-xl2 shadow-card p-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              tab === t.value ? 'bg-navy-900 text-white' : 'text-navy-500 hover:bg-navy-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="bg-white rounded-xl2 shadow-card">
          <EmptyState icon={Truck} title="No orders here" description="Orders containing your products will show up in this list." />
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="bg-white rounded-xl2 shadow-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="font-display font-semibold text-navy-900">#{o.orderNumber}</p>
                  <p className="text-xs text-navy-400 mt-0.5">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusBadge[o.status]}`}>{o.status}</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div className="space-y-1.5 text-sm">
                  <p className="font-medium text-navy-900">{o.customer?.name}</p>
                  {o.customer?.phone && (
                    <p className="text-navy-500 flex items-center gap-1.5 text-xs"><Phone className="w-3.5 h-3.5" /> {o.customer.phone}</p>
                  )}
                  <p className="text-navy-500 flex items-start gap-1.5 text-xs">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    {o.shippingAddress?.line1}, {o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.pincode}
                  </p>
                </div>
                <div className="space-y-1.5">
                  {o.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-navy-600">{it.name} × {it.qty}</span>
                      <span className="font-medium text-navy-900">₹{(it.price * it.qty).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm pt-1.5 border-t border-navy-100">
                    <span className="font-semibold text-navy-900">Your total</span>
                    <span className="font-semibold text-accent-600">₹{supplierTotal(o).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {o.status === 'placed' && (
                <div className="flex gap-3">
                  <button
                    disabled={busyId === o._id}
                    onClick={() => updateStatus(o, 'accepted')}
                    className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" /> Accept
                  </button>
                  <button
                    disabled={busyId === o._id}
                    onClick={() => setConfirmReject(o)}
                    className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-red-500 bg-red-50 hover:bg-red-100 disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <XIcon className="w-4 h-4" /> Reject
                  </button>
                </div>
              )}
              {o.status === 'accepted' && (
                <button
                  disabled={busyId === o._id}
                  onClick={() => updateStatus(o, 'dispatched')}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <Truck className="w-4 h-4" /> Mark as Dispatched
                </button>
              )}
              {o.status === 'dispatched' && (
                <button
                  disabled={busyId === o._id}
                  onClick={() => updateStatus(o, 'delivered')}
                  className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <PackageCheck className="w-4 h-4" /> Mark as Delivered
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />

      <ConfirmDialog
        open={!!confirmReject}
        title="Reject this order?"
        message={`Order #${confirmReject?.orderNumber} will be rejected and the customer notified. Stock will be restored.`}
        confirmLabel="Reject Order"
        loading={busyId === confirmReject?._id}
        onConfirm={() => updateStatus(confirmReject, 'rejected', 'Rejected by supplier')}
        onCancel={() => setConfirmReject(null)}
      />
    </div>
  );
}
