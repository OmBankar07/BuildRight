import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Hammer, ArrowRight, ArrowLeft, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import PasswordInput from '../components/common/PasswordInput';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();
  const password = watch('password');

  const onSubmit = async ({ password: newPassword }) => {
    try {
      const { data } = await api.post('/auth/reset-password', { token, password: newPassword });
      toast.success(data.message || 'Password reset — please sign in');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reset password — the link may have expired');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 py-12">
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl2 shadow-card-hover p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-navy-900 flex items-center justify-center mb-3">
            <Hammer className="w-6 h-6 text-accent-500" />
          </div>
          <h1 className="font-display font-bold text-2xl text-navy-900">Set New Password</h1>
          <p className="text-sm text-navy-500 mt-1 text-center">Choose a new password for your account.</p>
        </div>

        {!token ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <p className="text-sm text-navy-600">This reset link is missing or invalid.</p>
            <p className="text-xs text-navy-400 mt-1">Request a new one from the Forgot Password page.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <PasswordInput {...register('password', { required: true, minLength: 6 })} placeholder="New Password" />
              {errors.password && <p className="text-xs text-red-500 mt-1">Minimum 6 characters</p>}
            </div>
            <div>
              <PasswordInput
                {...register('confirmPassword', { required: true, validate: (v) => v === password || 'Passwords do not match' })}
                placeholder="Confirm New Password"
              />
              {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center !shadow-none disabled:opacity-60">
              {isSubmitting ? 'Resetting...' : 'RESET PASSWORD'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <Link to="/login" className="flex items-center justify-center gap-1 text-sm text-navy-500 hover:text-accent-500 mt-6">
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
