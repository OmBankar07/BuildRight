import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Hammer, Mail, ArrowRight, User, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/common/PasswordInput';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('user'); // 'user' covers both customer & supplier accounts

  const onSubmit = async ({ email, password, rememberMe }) => {
    try {
      const user = await login(email, password, rememberMe);
      const isAdminAccount = user.role === 'admin';
      if (mode === 'admin' && !isAdminAccount) {
        logout();
        toast.error('This account is not an admin account');
        return;
      }
      if (mode === 'user' && isAdminAccount) {
        logout();
        toast.error('Use the Admin tab to sign in to an admin account');
        return;
      }
      const redirect = location.state?.from || (user.role === 'admin' ? '/admin' : user.role === 'supplier' ? '/supplier' : '/customer');
      navigate(redirect, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 py-12">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1600&auto=format&fit=crop)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl2 shadow-card-hover p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-navy-900 flex items-center justify-center mb-3">
            <Hammer className="w-6 h-6 text-accent-500" />
          </div>
          <h1 className="font-display font-bold text-2xl text-navy-900">Welcome Back</h1>
          <p className="text-sm text-navy-500 mt-1">Sign in to your BuildRight account</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => setMode('user')}
            className={`border rounded-lg p-2.5 flex items-center justify-center gap-2 text-sm font-medium transition-colors ${mode === 'user' ? 'border-accent-500 bg-accent-50 text-accent-600' : 'border-navy-200 text-navy-600'}`}
          >
            <User className="w-4 h-4" /> User Login
          </button>
          <button
            type="button"
            onClick={() => setMode('admin')}
            className={`border rounded-lg p-2.5 flex items-center justify-center gap-2 text-sm font-medium transition-colors ${mode === 'admin' ? 'border-accent-500 bg-accent-50 text-accent-600' : 'border-navy-200 text-navy-600'}`}
          >
            <ShieldCheck className="w-4 h-4" /> Admin Login
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
                className="w-full border border-navy-200 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                placeholder="you@company.com"
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">Valid email is required</p>}
          </div>

          <div>
            <label className="text-xs font-semibold text-navy-500 mb-1 block">Password</label>
            <PasswordInput {...register('password', { required: true, minLength: 6 })} />
            {errors.password && <p className="text-xs text-red-500 mt-1">Minimum 6 characters</p>}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-navy-500 cursor-pointer">
              <input type="checkbox" {...register('rememberMe')} className="accent-accent-500 w-3.5 h-3.5" />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-xs font-semibold text-accent-500 hover:underline">
              Forgot Password?
            </Link>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center !shadow-none disabled:opacity-60">
            {isSubmitting ? 'Signing in...' : mode === 'admin' ? 'ADMIN SIGN IN' : 'SIGN IN'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-navy-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link to={mode === 'admin' ? '/register?role=admin' : '/register'} className="text-accent-500 font-semibold hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}
