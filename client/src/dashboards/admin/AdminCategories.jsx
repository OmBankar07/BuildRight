import { useEffect, useState } from 'react';
import { Plus, FolderTree, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../shared/Modal';
import ConfirmDialog from '../shared/ConfirmDialog';
import EmptyState from '../shared/EmptyState';
import { SkeletonRow } from '../shared/Skeleton';

const emptyForm = { name: '', icon: 'Package', description: '', isActive: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/categories', { params: { all: true } })
      .then(({ data }) => setCategories(data.data))
      .catch(() => toast.error('Could not load categories'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, icon: c.icon, description: c.description || '', isActive: c.isActive }); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Category name is required'); return; }
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/categories/${confirmDelete._id}`);
      toast.success('Category deleted');
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete category');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-navy-900">Categories</h1>
        <button onClick={openAdd} className="btn-primary !py-2.5 !px-4 text-sm !shadow-none">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Products</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={4}><SkeletonRow cols={4} /></td></tr>)}
              {!loading && categories.length === 0 && (
                <tr><td colSpan={4}><EmptyState icon={FolderTree} title="No categories yet" action={<button onClick={openAdd} className="btn-primary !py-2.5 !px-4 text-sm !shadow-none">Add Category</button>} /></td></tr>
              )}
              {!loading && categories.map((c) => (
                <tr key={c._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3 font-medium text-navy-900">{c.name}</td>
                  <td className="px-4 py-3 text-navy-600">{c.productCount ?? 0}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${c.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-navy-100 text-navy-500'}`}>
                      {c.isActive ? 'active' : 'hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(c)} className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-accent-500 hover:border-accent-300">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setConfirmDelete(c)} className="w-8 h-8 rounded-lg border border-navy-200 inline-flex items-center justify-center text-navy-500 hover:text-red-500 hover:border-red-300">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-navy-600">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy-600">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy-600">Lucide Icon Name</label>
            <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="e.g. Package" className="input-field mt-1" />
          </div>
          {editing && (
            <label className="flex items-center gap-2 text-sm text-navy-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded accent-accent-500" />
              Visible on the public site
            </label>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-navy-600 bg-navy-50 hover:bg-navy-100">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 btn-primary !shadow-none justify-center !py-2.5 text-sm disabled:opacity-60">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete this category?"
        message={`"${confirmDelete?.name}" can only be deleted if no products use it.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
