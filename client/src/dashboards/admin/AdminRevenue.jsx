import { useEffect, useState } from 'react';
import { IndianRupee, Award } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatCard from '../shared/StatCard';
import { SkeletonCard } from '../shared/Skeleton';
import EmptyState from '../shared/EmptyState';

const STATUS_COLORS = { placed: '#f7941d', accepted: '#3b82f6', dispatched: '#6366f1', delivered: '#10b981', rejected: '#ef4444', cancelled: '#94a3b8' };

export default function AdminRevenue() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard-stats').then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Could not load revenue data'))
      .finally(() => setLoading(false));
  }, []);

  const totalOrders = stats?.orderStatusBreakdown ? Object.values(stats.orderStatusBreakdown).reduce((a, b) => a + b, 0) : 0;
  const avgOrderValue = stats?.orderStatusBreakdown?.delivered ? Math.round((stats.totalRevenue || 0) / stats.orderStatusBreakdown.delivered) : 0;
  const pieData = stats?.orderStatusBreakdown ? Object.entries(stats.orderStatusBreakdown).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-navy-900">Revenue</h1>

      {loading ? (
        <div className="grid sm:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard icon={IndianRupee} label="Total Revenue (Delivered)" value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} />
          <StatCard icon={IndianRupee} label="Avg. Delivered Order Value" value={`₹${avgOrderValue.toLocaleString('en-IN')}`} />
          <StatCard icon={IndianRupee} label="Total Orders (All Statuses)" value={totalOrders} />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Platform Revenue — Last 6 Months</h2>
          {!loading && (!stats?.revenueChart || stats.revenueChart.length === 0) ? (
            <EmptyState icon={IndianRupee} title="No revenue yet" />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.revenueChart || []}>
                  <defs>
                    <linearGradient id="revFill2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f7941d" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#f7941d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  <Area type="monotone" dataKey="total" stroke="#f7941d" strokeWidth={2.5} fill="url(#revFill2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Order Status Mix</h2>
          {!loading && pieData.length === 0 ? (
            <EmptyState title="No orders yet" />
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                    {pieData.map((entry) => <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl2 shadow-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-accent-500" />
          <h2 className="font-display font-semibold text-navy-900">Top Suppliers by Revenue</h2>
        </div>
        {!loading && (!stats?.topSuppliersByRevenue || stats.topSuppliersByRevenue.length === 0) ? (
          <EmptyState title="No delivered orders yet" />
        ) : (
          <div className="space-y-3">
            {stats?.topSuppliersByRevenue?.map((s, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-navy-700">{i + 1}. {s.name || 'Unnamed Supplier'}</span>
                <span className="font-semibold text-accent-600">₹{s.revenue.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
