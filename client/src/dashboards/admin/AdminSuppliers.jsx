import { useEffect, useState, useCallback } from 'react';
import { Shield, Check, X as XIcon, Star, Ban, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonRow, SkeletonCard } from '../shared/Skeleton';

export default function AdminSuppliers() {
  const [pending, setPending] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [busyId, setBusyId] = useState(null);
  const [confirmReject, setConfirmReject] = useState(null);

  const loadPending = useCallback(() => {
    setPendingLoading(true);
    api.get('/admin/suppliers/pending').then(({ data }) => setPending(data.data))
      .catch(() => toast.error('Could not load pending suppliers'))
      .finally(() => setPendingLoading(false));
  }, []);

  const loadAll = useCallback((page = 1) => {
    setLoading(true);
    api.get('/admin/users', { params: { page, role: 'supplier' } })
      .then(({ data }) => { setSuppliers(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load suppliers'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadPending(); loadAll(1); }, [loadPending, loadAll]);

  const approve = async (s) => {
    setBusyId(s._id);
    try {
      await api.patch(`/admin/suppliers/${s._id}/approve`);
      toast.success(`${s.name} approved`);
      loadPending(); loadAll(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not approve supplier');
    } finally {
      setBusyId(null);
    }
  };

  const reject = async () => {
    if (!confirmReject) return;
    setBusyId(confirmReject._id);
    try {
      await api.patch(`/admin/suppliers/${confirmReject._id}/reject`);
      toast.success(`${confirmReject.name} rejected`);
      setConfirmReject(null);
      loadPending(); loadAll(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reject supplier');
    } finally {
      setBusyId(null);
    }
  };

  const toggleBlock = async (s) => {
    setBusyId(s._id);
    try {
      await api.patch(`/admin/users/${s._id}/${s.status === 'blocked' ? 'unblock' : 'block'}`);
      toast.success(s.status === 'blocked' ? 'Supplier unblocked' : 'Supplier blocked');
      loadAll(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-navy-900">Suppliers</h1>

      <div>
        <h2 className="font-display font-semibold text-navy-900 mb-3">Pending Approval</h2>
        {pendingLoading ? (
          <div className="grid sm:grid-cols-2 gap-4">{Array.from({ length: 2 }).map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : pending.length === 0 ? (
          <div className="bg-white rounded-xl2 shadow-card"><EmptyState icon={Shield} title="Nothing pending" description="New supplier applications will appear here for review." /></div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {pending.map((s) => (
              <div key={s._id} className="bg-white rounded-xl2 shadow-card p-5">
                <p className="font-display font-semibold text-navy-900">{s.supplierProfile?.companyName || s.name}</p>
                <p className="text-xs text-navy-500 mt-0.5">{s.name} · {s.email}</p>
                {s.supplierProfile?.gstNumber && <p className="text-xs text-navy-400 mt-1">GST: {s.supplierProfile.gstNumber}</p>}
                <div className="flex gap-3 mt-4">
                  <button disabled={busyId === s._id} onClick={() => approve(s)} className="flex-1 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 flex items-center justify-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button disabled={busyId === s._id} onClick={() => setConfirmReject(s)} className="flex-1 py-2 rounded-lg text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 disabled:opacity-60 flex items-center justify-center gap-1.5">
                    <XIcon className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-display font-semibold text-navy-900 mb-3">All Suppliers</h2>
        <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                  <th className="px-4 py-3 font-semibold">Company</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={5}><SkeletonRow cols={5} /></td></tr>)}
                {!loading && suppliers.length === 0 && (
                  <tr><td colSpan={5}><EmptyState icon={Shield} title="No suppliers yet" /></td></tr>
                )}
                {!loading && suppliers.map((s) => (
                  <tr key={s._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                    <td className="px-4 py-3 font-medium text-navy-900">{s.supplierProfile?.companyName || '—'}</td>
                    <td className="px-4 py-3 text-navy-600">{s.name}<br /><span className="text-xs text-navy-400">{s.email}</span></td>
                    <td className="px-4 py-3 text-navy-600">
                      <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-accent-500 fill-accent-500" /> {s.supplierProfile?.rating?.toFixed(1) || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${s.status === 'blocked' ? 'bg-red-50 text-red-500' : s.supplierProfile?.approved ? 'bg-emerald-50 text-emerald-600' : 'bg-navy-100 text-navy-500'}`}>
                        {s.status === 'blocked' ? 'blocked' : s.supplierProfile?.approved ? 'approved' : 'pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        disabled={busyId === s._id}
                        onClick={() => toggleBlock(s)}
                        className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-accent-500 hover:border-accent-300 disabled:opacity-30"
                      >
                        {s.status === 'blocked' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4"><Pagination page={meta.page} totalPages={meta.totalPages} onChange={loadAll} /></div>
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmReject}
        title="Reject this supplier?"
        message={`"${confirmReject?.name}" will not be able to list products. You can review their application again later.`}
        confirmLabel="Reject"
        loading={busyId === confirmReject?._id}
        onConfirm={reject}
        onCancel={() => setConfirmReject(null)}
      />
    </div>
  );
}
