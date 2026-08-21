import { useState } from 'react';
import { Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdminSettings() {
  const { user, updateUser } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(user?.preferences?.emailNotifications ?? true);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/admin/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password updated');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update password');
    } finally {
      setSavingPw(false);
    }
  };

  const togglePreference = async () => {
    const next = !emailNotifications;
    setEmailNotifications(next);
    setSavingPrefs(true);
    try {
      const { data } = await api.put('/admin/preferences', { emailNotifications: next });
      updateUser(data.data);
    } catch {
      setEmailNotifications(!next);
      toast.error('Could not update preference');
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-display font-bold text-navy-900">Settings</h1>

      <div className="bg-white rounded-xl2 shadow-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center"><Lock className="w-5 h-5" /></div>
          <h2 className="font-display font-semibold text-navy-900">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-navy-600">Current Password</label>
            <input type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="input-field mt-1" required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-navy-600">New Password</label>
              <input type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="input-field mt-1" required minLength={6} />
            </div>
            <div>
              <label className="text-xs font-semibold text-navy-600">Confirm New Password</label>
              <input type="password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="input-field mt-1" required minLength={6} />
            </div>
          </div>
          <button type="submit" disabled={savingPw} className="btn-primary !shadow-none !py-2.5 text-sm disabled:opacity-60">
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl2 shadow-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center"><Mail className="w-5 h-5" /></div>
          <h2 className="font-display font-semibold text-navy-900">Notification Preferences</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-navy-900">Email me about pending supplier approvals</p>
            <p className="text-xs text-navy-400 mt-0.5">We&apos;ll send an email whenever a new supplier signs up.</p>
          </div>
          <button
            onClick={togglePreference}
            disabled={savingPrefs}
            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${emailNotifications ? 'bg-accent-500' : 'bg-navy-200'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${emailNotifications ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
