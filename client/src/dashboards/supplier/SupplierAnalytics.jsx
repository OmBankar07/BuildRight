import { useEffect, useState } from 'react';
import { IndianRupee, ShoppingBag, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import toast from 'react-hot-toast';
import api from '../../services/api';
import StatCard from '../shared/StatCard';
import { SkeletonCard } from '../shared/Skeleton';
import EmptyState from '../shared/EmptyState';

const STATUS_COLORS = {
  placed: '#f7941d',
  accepted: '#3b82f6',
  dispatched: '#6366f1',
  delivered: '#10b981',
  rejected: '#ef4444',
  cancelled: '#94a3b8',
};

export default function SupplierAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/supplier/dashboard-stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Could not load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const totalOrders = stats?.statusBreakdown ? Object.values(stats.statusBreakdown).reduce((a, b) => a + b, 0) : 0;
  const avgOrderValue = totalOrders ? Math.round((stats?.totalRevenue || 0) / totalOrders) : 0;
  const pieData = stats?.statusBreakdown
    ? Object.entries(stats.statusBreakdown).map(([status, count]) => ({ name: status, value: count }))
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-navy-900">Analytics</h1>

      {loading ? (
        <div className="grid sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-3 gap-4">
          <StatCard icon={IndianRupee} label="Total Revenue (Delivered)" value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} />
          <StatCard icon={ShoppingBag} label="Total Orders" value={totalOrders} />
          <StatCard icon={TrendingUp} label="Avg. Order Value" value={`₹${avgOrderValue.toLocaleString('en-IN')}`} />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Revenue Trend</h2>
          {!loading && (!stats?.salesChart || stats.salesChart.length === 0) ? (
            <EmptyState icon={IndianRupee} title="No revenue data yet" />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats?.salesChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#8b93a7" />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  <Line type="monotone" dataKey="total" stroke="#f7941d" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Order Status</h2>
          {!loading && pieData.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="No orders yet" />
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
                    ))}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
