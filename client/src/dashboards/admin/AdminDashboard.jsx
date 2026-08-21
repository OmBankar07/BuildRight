import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Shield, Package, ShoppingCart, IndianRupee, ArrowRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatCard from '../shared/StatCard';
import { SkeletonCard } from '../shared/Skeleton';
import EmptyState from '../shared/EmptyState';

const ACTION_LABELS = {
  login: 'logged in',
  'register.customer': 'registered as a customer',
  'register.supplier': 'registered as a supplier',
  'register.admin': 'registered as an admin',
  'user.block': 'blocked a user',
  'user.unblock': 'unblocked a user',
  'user.delete': 'deleted a user',
  'supplier.approve': 'approved a supplier',
  'supplier.reject': 'rejected a supplier',
  'product.create': 'added a product',
  'product.update': 'updated a product',
  'product.delete': 'deleted a product',
  'product.status': 'changed a product status',
  'order.create': 'placed an order',
  'order.status': 'updated an order status',
  'category.create': 'created a category',
  'category.update': 'updated a category',
  'category.delete': 'deleted a category',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard-stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Could not load dashboard stats'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-navy-900">Admin Dashboard</h1>
        <p className="text-sm text-navy-500 mt-1">Platform overview and management controls.</p>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Total Customers" value={stats?.userCount ?? 0} />
          <StatCard
            icon={Shield}
            label="Suppliers"
            value={stats?.supplierCount ?? 0}
            trend={stats?.pendingSuppliers ? `${stats.pendingSuppliers} pending approval` : undefined}
            trendUp={false}
          />
          <StatCard icon={Package} label="Products Listed" value={stats?.productCount ?? 0} />
          <StatCard icon={ShoppingCart} label="Total Orders" value={stats?.orderCount ?? 0} />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Revenue — Last 6 Months</h2>
            <p className="text-lg font-display font-bold text-accent-600">₹{(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}</p>
          </div>
          {!loading && (!stats?.revenueChart || stats.revenueChart.length === 0) ? (
            <EmptyState icon={IndianRupee} title="No revenue yet" description="Revenue from delivered orders will appear here." />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.revenueChart || []}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f7941d" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#f7941d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  <Area type="monotone" dataKey="total" stroke="#f7941d" strokeWidth={2.5} fill="url(#revFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Recent Activity</h2>
            <Link to="/admin/activity" className="text-xs font-semibold text-accent-500 flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {!loading && (!stats?.recentActivity || stats.recentActivity.length === 0) ? (
            <EmptyState title="No activity yet" />
          ) : (
            <div className="space-y-3.5">
              {stats?.recentActivity?.map((a) => (
                <div key={a._id} className="text-sm">
                  <p className="text-navy-700">
                    <span className="font-medium text-navy-900">{a.actorEmail || 'System'}</span>{' '}
                    {ACTION_LABELS[a.action] || a.action}
                  </p>
                  <p className="text-xs text-navy-400 mt-0.5">{new Date(a.createdAt).toLocaleString('en-IN')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {!loading && stats?.pendingSuppliers > 0 && (
        <div className="bg-accent-50 border border-accent-200 rounded-xl2 p-4 flex items-center justify-between">
          <p className="text-sm text-navy-800">
            <span className="font-semibold">{stats.pendingSuppliers}</span> supplier{stats.pendingSuppliers > 1 ? 's' : ''} waiting for approval.
          </p>
          <Link to="/admin/suppliers" className="text-xs font-semibold text-accent-600 hover:underline flex items-center gap-1">
            Review now <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}
    </div>
  );
}
