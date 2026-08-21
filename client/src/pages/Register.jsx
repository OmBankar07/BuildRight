import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Hammer, ArrowRight, User, Store, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/common/PasswordInput';

export default function Register() {
  const [params] = useSearchParams();
  const defaultRole = params.get('role') === 'supplier' ? 'supplier' : params.get('role') === 'admin' ? 'admin' : 'customer';
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: defaultRole } });
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const role = watch('role');

  const onSubmit = async (data) => {
    try {
      const user = await signUp(data);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'supplier' ? '/supplier' : '/customer', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 py-12">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1590644365607-1c5a0a3ba8dc?q=80&w=1600&auto=format&fit=crop)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl2 shadow-card-hover p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-navy-900 flex items-center justify-center mb-3">
            <Hammer className="w-6 h-6 text-accent-500" />
          </div>
          <h1 className="font-display font-bold text-2xl text-navy-900">Create Account</h1>
          <p className="text-sm text-navy-500 mt-1">Join BuildRight today</p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-5">
          <label className={`cursor-pointer border rounded-lg p-2.5 flex flex-col items-center gap-1 text-xs font-medium transition-colors ${role === 'customer' ? 'border-accent-500 bg-accent-50 text-accent-600' : 'border-navy-200 text-navy-600'}`}>
            <input type="radio" value="customer" {...register('role')} className="hidden" />
            <User className="w-4 h-4" /> Customer
          </label>
          <label className={`cursor-pointer border rounded-lg p-2.5 flex flex-col items-center gap-1 text-xs font-medium transition-colors ${role === 'supplier' ? 'border-accent-500 bg-accent-50 text-accent-600' : 'border-navy-200 text-navy-600'}`}>
            <input type="radio" value="supplier" {...register('role')} className="hidden" />
            <Store className="w-4 h-4" /> Supplier
          </label>
          <label className={`cursor-pointer border rounded-lg p-2.5 flex flex-col items-center gap-1 text-xs font-medium transition-colors ${role === 'admin' ? 'border-accent-500 bg-accent-50 text-accent-600' : 'border-navy-200 text-navy-600'}`}>
            <input type="radio" value="admin" {...register('role')} className="hidden" />
            <ShieldCheck className="w-4 h-4" /> Admin
          </label>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div>
            <input
              {...register('name', { required: true })}
              placeholder="Full Name"
              className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">Name is required</p>}
          </div>
          <div>
            <input
              type="email"
              {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
              placeholder="Email Address"
              className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">Valid email is required</p>}
          </div>
          <div>
            <input
              {...register('phone', { required: true })}
              placeholder="Phone Number"
              className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            {errors.phone && <p className="text-xs text-red-500 mt-1">Phone is required</p>}
          </div>
          {role === 'supplier' && (
            <div>
              <input
                {...register('companyName', { required: role === 'supplier' })}
                placeholder="Company Name"
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              {errors.companyName && <p className="text-xs text-red-500 mt-1">Company name is required</p>}
            </div>
          )}
          {role === 'admin' && (
            <div>
              <input
                {...register('adminCode', { required: role === 'admin' })}
                placeholder="Admin Invite Code"
                className="w-full border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
              {errors.adminCode && <p className="text-xs text-red-500 mt-1">Admin invite code is required</p>}
              <p className="text-[11px] text-navy-400 mt-1">Ask an existing administrator for the invite code.</p>
            </div>
          )}
          <div>
            <PasswordInput {...register('password', { required: true, minLength: 6 })} placeholder="Password" />
            {errors.password && <p className="text-xs text-red-500 mt-1">Minimum 6 characters</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center !shadow-none disabled:opacity-60">
            {isSubmitting ? 'Creating...' : 'CREATE ACCOUNT'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {role === 'supplier' && (
          <p className="text-[11px] text-navy-400 mt-3 text-center">Supplier accounts require admin approval before you can list products.</p>
        )}

        <p className="text-center text-sm text-navy-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-500 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
