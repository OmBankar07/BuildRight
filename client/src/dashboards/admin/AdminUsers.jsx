import { useEffect, useState, useCallback } from 'react';
import { Search, Users, Ban, CheckCircle2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import ConfirmDialog from '../shared/ConfirmDialog';
import { SkeletonRow } from '../shared/Skeleton';

const roleBadge = {
  customer: 'bg-blue-50 text-blue-600',
  supplier: 'bg-indigo-50 text-indigo-600',
  admin: 'bg-navy-900 text-white',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api
      .get('/admin/users', { params: { page, q: search || undefined, role: role || undefined, status: status || undefined } })
      .then(({ data }) => { setUsers(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load users'))
      .finally(() => setLoading(false));
  }, [search, role, status]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  const toggleBlock = async (u) => {
    setBusyId(u._id);
    try {
      await api.patch(`/admin/users/${u._id}/${u.status === 'blocked' ? 'unblock' : 'block'}`);
      toast.success(u.status === 'blocked' ? 'User unblocked' : 'User blocked');
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete._id);
    try {
      await api.delete(`/admin/users/${confirmDelete._id}`);
      toast.success('User deleted');
      setConfirmDelete(null);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete user');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Users</h1>

      <div className="flex flex-col sm:flex-row gap-3 bg-white rounded-xl2 shadow-card p-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="input-field pl-9" />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field sm:w-40">
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="supplier">Supplier</option>
          <option value="admin">Admin</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field sm:w-40">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={6}><SkeletonRow cols={6} /></td></tr>)}
              {!loading && users.length === 0 && (
                <tr><td colSpan={6}><EmptyState icon={Users} title="No users found" description="Try a different search or filter." /></td></tr>
              )}
              {!loading && users.map((u) => (
                <tr key={u._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3 font-medium text-navy-900">{u.name}</td>
                  <td className="px-4 py-3 text-navy-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${roleBadge[u.role]}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${u.status === 'blocked' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-navy-500 text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        disabled={busyId === u._id || u.role === 'admin'}
                        onClick={() => toggleBlock(u)}
                        title={u.status === 'blocked' ? 'Unblock' : 'Block'}
                        className="w-8 h-8 rounded-lg border border-navy-200 flex items-center justify-center text-navy-500 hover:text-accent-500 hover:border-accent-300 disabled:opacity-30"
                      >
                        {u.status === 'blocked' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        disabled={u.role === 'admin'}
                        onClick={() => setConfirmDelete(u)}
                        title="Delete"
                        className="w-8 h-8 rounded-lg border border-navy-200 flex items-center justify-center text-navy-500 hover:text-red-500 hover:border-red-300 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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
        open={!!confirmDelete}
        title="Delete this user?"
        message={`"${confirmDelete?.name}" will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        loading={busyId === confirmDelete?._id}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
