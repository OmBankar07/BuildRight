import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, X, Package, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Modal from '../shared/Modal';
import ConfirmDialog from '../shared/ConfirmDialog';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import { SkeletonRow } from '../shared/Skeleton';

const emptyForm = { name: '', description: '', category: '', brand: '', price: '', unit: 'unit', stock: '' };
const UNITS = ['unit', 'bag', 'kg', 'ton', 'piece', 'sqft', 'cft', 'litre', '20L drum'];

export default function SupplierProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api
      .get('/products/mine/list', { params: { page, q: search || undefined, status: statusFilter || undefined } })
      .then(({ data }) => {
        setProducts(data.data);
        setMeta(data.meta);
      })
      .catch(() => toast.error('Could not load products'))
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setSpecs([{ key: '', value: '' }]);
    setFiles([]);
    setExistingImages([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name, description: p.description, category: p.category?._id || p.category,
      brand: p.brand || '', price: p.price, unit: p.unit, stock: p.stock,
    });
    const specEntries = p.specifications ? Object.entries(p.specifications) : [];
    setSpecs(specEntries.length ? specEntries.map(([key, value]) => ({ key, value })) : [{ key: '', value: '' }]);
    setFiles([]);
    setExistingImages(p.images || []);
    setModalOpen(true);
  };

  const updateSpec = (i, field, val) => {
    setSpecs((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)));
  };
  const addSpecRow = () => setSpecs((prev) => [...prev, { key: '', value: '' }]);
  const removeSpecRow = (i) => setSpecs((prev) => prev.filter((_, idx) => idx !== i));
  const removeExistingImage = (url) => setExistingImages((prev) => prev.filter((u) => u !== url));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.category || form.price === '') {
      toast.error('Name, description, category and price are required');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      const specObj = Object.fromEntries(specs.filter((s) => s.key.trim()).map((s) => [s.key.trim(), s.value]));
      fd.append('specifications', JSON.stringify(specObj));
      files.forEach((f) => fd.append('images', f));
      if (editing) {
        const removed = (editing.images || []).filter((u) => !existingImages.includes(u));
        if (removed.length) fd.append('removeImages', JSON.stringify(removed));
        await api.put(`/products/${editing._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product updated');
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Product added');
      }
      setModalOpen(false);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${confirmDelete._id}`);
      toast.success('Product deleted');
      setConfirmDelete(null);
      load(meta.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete product');
    } finally {
      setDeleting(false);
    }
  };

  const statusBadge = {
    active: 'bg-emerald-50 text-emerald-600',
    inactive: 'bg-navy-100 text-navy-500',
    out_of_stock: 'bg-red-50 text-red-500',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-display font-bold text-navy-900">Products</h1>
        <button onClick={openAdd} className="btn-primary !py-2.5 !px-4 text-sm !shadow-none">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 bg-white rounded-xl2 shadow-card p-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your products..."
            className="w-full border border-navy-200 rounded-lg pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={6}><SkeletonRow cols={6} /></td></tr>
                ))}
              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={Package}
                      title="No products yet"
                      description="Add your first product so customers can start ordering."
                      action={<button onClick={openAdd} className="btn-primary !py-2.5 !px-4 text-sm !shadow-none">Add Product</button>}
                    />
                  </td>
                </tr>
              )}
              {!loading &&
                products.map((p) => (
                  <tr key={p._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-navy-50 overflow-hidden shrink-0">
                          {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-navy-900 truncate max-w-[220px]">{p.name}</p>
                          <p className="text-xs text-navy-400">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-navy-600">{p.category?.name || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-navy-900">₹{p.price}<span className="text-xs font-normal text-navy-400">/{p.unit}</span></td>
                    <td className="px-4 py-3 text-navy-600">{p.stock}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${statusBadge[p.status]}`}>{p.status.replace('_', ' ')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(p)} className="w-8 h-8 rounded-lg border border-navy-200 flex items-center justify-center text-navy-500 hover:text-accent-500 hover:border-accent-300">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setConfirmDelete(p)} className="w-8 h-8 rounded-lg border border-navy-200 flex items-center justify-center text-navy-500 hover:text-red-500 hover:border-red-300">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="px-4">
          <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'} maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-navy-600">Product Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-1" required />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-navy-600">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field mt-1" required>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600">Brand</label>
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600">Price (₹)</label>
              <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field mt-1" required />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600">Unit</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="input-field mt-1">
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600">Stock Quantity</label>
              <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field mt-1" required />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-600">Specifications (optional)</label>
            <div className="space-y-2 mt-1">
              {specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input placeholder="e.g. Grade" value={s.key} onChange={(e) => updateSpec(i, 'key', e.target.value)} className="input-field flex-1" />
                  <input placeholder="e.g. 53" value={s.value} onChange={(e) => updateSpec(i, 'value', e.target.value)} className="input-field flex-1" />
                  <button type="button" onClick={() => removeSpecRow(i)} className="w-9 h-9 shrink-0 rounded-lg border border-navy-200 flex items-center justify-center text-navy-400 hover:text-red-500">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addSpecRow} className="text-xs font-semibold text-accent-500 hover:underline">+ Add specification</button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-600">Images</label>
            {existingImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {existingImages.map((url) => (
                  <div key={url} className="relative w-16 h-16 rounded-lg overflow-hidden border border-navy-200">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeExistingImage(url)} className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-navy-950/70 text-white flex items-center justify-center">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <label className="mt-2 flex items-center gap-2 border border-dashed border-navy-300 rounded-lg px-3 py-3 text-sm text-navy-500 cursor-pointer hover:border-accent-400">
              <Upload className="w-4 h-4" />
              {files.length ? `${files.length} file(s) selected` : 'Click to upload images (max 6, 5MB each)'}
              <input type="file" accept="image/*" multiple hidden onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 6))} />
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-navy-600 bg-navy-50 hover:bg-navy-100">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 btn-primary !shadow-none justify-center !py-2.5 text-sm disabled:opacity-60">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete this product?"
        message={`"${confirmDelete?.name}" will be permanently removed from your catalog.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
