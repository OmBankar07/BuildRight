import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Hammer, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { forgotPassword } = useAuth();

  const onSubmit = async ({ email }) => {
    try {
      await forgotPassword(email);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 py-12">
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl2 shadow-card-hover p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-lg bg-navy-900 flex items-center justify-center mb-3">
            <Hammer className="w-6 h-6 text-accent-500" />
          </div>
          <h1 className="font-display font-bold text-2xl text-navy-900">Reset Password</h1>
          <p className="text-sm text-navy-500 mt-1 text-center">Enter your email and we&apos;ll send you a reset link.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
              placeholder="you@company.com"
              className="w-full border border-navy-200 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">Valid email is required</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center !shadow-none disabled:opacity-60">
            {isSubmitting ? 'Sending...' : 'SEND RESET LINK'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <Link to="/login" className="flex items-center justify-center gap-1 text-sm text-navy-500 hover:text-accent-500 mt-6">
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>
      </div>
    </div>
  );
}
