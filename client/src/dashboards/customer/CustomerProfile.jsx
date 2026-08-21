import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, MapPin, Save, Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function CustomerProfile() {
  const { user, updateUser } = useAuth();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      pincode: user?.address?.pincode || '',
    },
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || '');

  const onAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    try {
      const fd = new FormData();
      fd.append('name', data.name);
      fd.append('phone', data.phone);
      fd.append('address', JSON.stringify({ city: data.city, state: data.state, pincode: data.pincode }));
      if (avatarFile) fd.append('avatar', avatarFile);
      const { data: res } = await api.put('/customer/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(res.data);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Profile</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl2 shadow-card p-6">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="w-16 h-16 rounded-full bg-navy-900 text-white flex items-center justify-center text-2xl font-bold overflow-hidden">
              {preview ? <img src={preview} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
            </div>
            <label className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-accent-500 text-white flex items-center justify-center cursor-pointer border-2 border-white">
              <Camera className="w-3 h-3" />
              <input type="file" accept="image/*" hidden onChange={onAvatarChange} />
            </label>
          </div>
          <p className="text-center font-semibold text-navy-900">{user?.name}</p>
          <p className="text-center text-xs text-navy-500 mt-1 capitalize">{user?.role}</p>
          <p className="text-center text-xs text-navy-400 mt-3">{user?.email}</p>
          <div className="mt-5 p-3 rounded-lg bg-accent-50 text-center">
            <p className="text-xs text-navy-500 mb-1">Member Since</p>
            <p className="font-semibold text-navy-900 text-sm">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : 'Recently'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-6 space-y-4">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Edit Profile</h2>
          
          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> Full Name
            </label>
            <input
              {...register('name', { required: true })}
              className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-navy-500 mb-1 block flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> Email
              </label>
              <input type="email" {...register('email')} disabled className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm bg-navy-50 cursor-not-allowed" />
              <p className="text-[10px] text-navy-400 mt-1">Cannot change email — contact support to migrate accounts</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-500 mb-1 block flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> Phone
              </label>
              <input {...register('phone', { required: true })} className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Default Delivery Address
            </label>
            <input {...register('city')} placeholder="City" className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-accent-500" />
            <div className="grid sm:grid-cols-2 gap-3">
              <input {...register('state')} placeholder="State" className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
              <input {...register('pincode')} placeholder="Pincode" className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center !shadow-none !py-2.5 disabled:opacity-60">
            {isSubmitting ? 'Saving...' : 'Save Changes'} <Save className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
