import { useState } from 'react';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);

  const onAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('phone', form.phone);
      if (avatarFile) fd.append('avatar', avatarFile);
      const { data } = await api.put('/admin/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(data.data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <h1 className="text-2xl font-display font-bold text-navy-900">Admin Profile</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl2 shadow-card p-6 space-y-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-navy-900 text-white flex items-center justify-center text-2xl font-bold overflow-hidden">
              {preview ? <img src={preview} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
            </div>
            <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-accent-500 text-white flex items-center justify-center cursor-pointer border-2 border-white">
              <Camera className="w-3.5 h-3.5" />
              <input type="file" accept="image/*" hidden onChange={onAvatarChange} />
            </label>
          </div>
          <div>
            <p className="font-display font-semibold text-navy-900">{user?.name}</p>
            <p className="text-xs text-navy-400">{user?.email}</p>
            <span className="inline-block mt-1 text-[10px] font-semibold text-navy-100 bg-navy-900 px-2 py-0.5 rounded-full">Administrator</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-navy-600">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-navy-600">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field mt-1" />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary !shadow-none !py-2.5 text-sm disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
