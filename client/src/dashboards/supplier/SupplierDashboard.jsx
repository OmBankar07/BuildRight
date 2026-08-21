import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, IndianRupee, Star, ArrowRight, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../shared/StatCard';
import { SkeletonCard } from '../shared/Skeleton';
import EmptyState from '../shared/EmptyState';

export default function SupplierDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const approved = user?.supplierProfile?.approved;

  useEffect(() => {
    let active = true;
    if (!approved) {
      setLoading(false);
      return;
    }
    api
      .get('/supplier/dashboard-stats')
      .then(({ data }) => active && setStats(data.data))
      .catch(() => toast.error('Could not load dashboard stats'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [approved]);

  if (!approved) {
    return (
      <div className="bg-white rounded-xl2 shadow-card p-10 text-center max-w-xl mx-auto mt-10">
        <div className="w-14 h-14 rounded-full bg-accent-50 text-accent-500 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-display font-bold text-navy-900">Pending Admin Approval</h1>
        <p className="text-sm text-navy-500 mt-2">
          Your supplier account is under review. Once an admin approves your profile, you&apos;ll be able to list
          products and start receiving orders. This usually takes 1–2 business days.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-navy-900">Hi {user?.name?.split(' ')[0]}, here&apos;s your store 👋</h1>
        <p className="text-sm text-navy-500 mt-1">A quick look at products, orders and sales.</p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Package} label="Active Products" value={stats?.productCount ?? 0} />
          <StatCard icon={Clock} label="Pending Orders" value={stats?.pendingOrders ?? 0} />
          <StatCard icon={IndianRupee} label="Sales This Month" value={`₹${(stats?.monthlySales ?? 0).toLocaleString('en-IN')}`} />
          <StatCard icon={Star} label="Average Rating" value={stats?.avgRating ? stats.avgRating.toFixed(1) : '—'} />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Sales — Last 6 Months</h2>
          {!loading && (!stats?.salesChart || stats.salesChart.length === 0) ? (
            <EmptyState icon={IndianRupee} title="No sales yet" description="Once customers place delivered orders for your products, revenue will appear here." />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.salesChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  <Bar dataKey="total" fill="#f7941d" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Top Products</h2>
            <Link to="/supplier/products" className="text-xs font-semibold text-accent-500 flex items-center gap-1 hover:underline">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {!loading && (!stats?.topProducts || stats.topProducts.length === 0) ? (
            <EmptyState icon={Package} title="No products yet" description="Add your first product to start selling." />
          ) : (
            <div className="space-y-3">
              {stats?.topProducts?.map((p) => (
                <div key={p._id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-navy-50 overflow-hidden shrink-0">
                    {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-navy-900 truncate">{p.name}</p>
                    <p className="text-xs text-navy-400">{p.stock} {p.unit} in stock</p>
                  </div>
                  <p className="text-xs font-semibold text-accent-600">₹{p.price}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
