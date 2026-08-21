import { useState } from 'react';
import { Lock, Bell, Eye, Shield, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function CustomerSettings() {
  const { user, updateUser, logout } = useAuth();
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(user?.preferences?.emailNotifications ?? true);
  const [visibility, setVisibility] = useState(user?.preferences?.reviewVisibility || 'private');

  const toggleEmailNotifications = async () => {
    const next = !emailNotifications;
    setEmailNotifications(next);
    try {
      const { data } = await api.put('/customer/preferences', { emailNotifications: next });
      updateUser(data.data);
    } catch {
      setEmailNotifications(!next);
      toast.error('Could not update preference');
    }
  };

  const changeVisibility = async (e) => {
    const next = e.target.value;
    const prev = visibility;
    setVisibility(next);
    try {
      const { data } = await api.put('/customer/preferences', { reviewVisibility: next });
      updateUser(data.data);
    } catch {
      setVisibility(prev);
      toast.error('Could not update preference');
    }
  };

  const handleChangePassword = async () => {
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
      await api.put('/customer/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPwdForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Settings</h1>

      <div className="space-y-4">
        {/* Notifications */}
        <div className="bg-white rounded-xl2 shadow-card p-5 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0 mt-1">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-navy-900">Email Notifications</p>
              <p className="text-sm text-navy-500 mt-0.5">Get updates on orders, offers, and new products</p>
            </div>
          </div>
          <button
            onClick={toggleEmailNotifications}
            className={`w-10 h-6 rounded-full cursor-pointer relative transition-colors shrink-0 ${emailNotifications ? 'bg-accent-500' : 'bg-navy-200'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${emailNotifications ? 'right-1' : 'left-1'}`} />
          </button>
        </div>

        {/* Privacy */}
        <div className="bg-white rounded-xl2 shadow-card p-5 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0 mt-1">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-navy-900">Profile Visibility</p>
              <p className="text-sm text-navy-500 mt-0.5">Allow suppliers to see your review history</p>
            </div>
          </div>
          <select value={visibility} onChange={changeVisibility} className="border border-navy-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none shrink-0">
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0 mt-1">
              <Lock className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-navy-900">Password</p>
              <p className="text-sm text-navy-500 mt-0.5">Change your password to keep your account secure</p>
            </div>
          </div>
          {!showPwdForm ? (
            <button onClick={() => setShowPwdForm(true)} className="btn-outline-navy !shadow-none !py-2.5 text-sm">
              Change Password
            </button>
          ) : (
            <div className="space-y-3">
              <input
                type="password" placeholder="Current Password" value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              <input
                type="password" placeholder="New Password" value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              <input
                type="password" placeholder="Confirm New Password" value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowPwdForm(false)} className="btn-outline-navy flex-1 !shadow-none !py-2.5 text-sm">Cancel</button>
                <button onClick={handleChangePassword} disabled={savingPw} className="btn-primary flex-1 !shadow-none !py-2.5 text-sm disabled:opacity-60">
                  {savingPw ? 'Updating...' : 'Update'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Security */}
        <div className="bg-white rounded-xl2 shadow-card p-5 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-500 flex items-center justify-center shrink-0 mt-1">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-navy-900">Two-Factor Authentication</p>
              <p className="text-sm text-navy-500 mt-0.5">Add an extra layer of security to your account</p>
            </div>
          </div>
          <button onClick={() => toast('Two-factor authentication is coming soon')} className="btn-outline-navy !shadow-none !py-2.5 text-sm shrink-0">
            Enable
          </button>
        </div>

        {/* Logout */}
        <div className="bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0 mt-1">
              <LogOut className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-navy-900">Logout</p>
              <p className="text-sm text-navy-500 mt-0.5">Sign out of your account</p>
            </div>
          </div>
          <button onClick={logout} className="mt-4 px-4 py-2.5 rounded-lg text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 transition-colors">
            Logout Now
          </button>
        </div>
      </div>
    </div>
  );
}
