import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, ClipboardList, Heart, IndianRupee, ArrowRight, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import StatCard from '../shared/StatCard';
import { SkeletonCard } from '../shared/Skeleton';
import EmptyState from '../shared/EmptyState';

const statusColor = {
  placed: 'bg-accent-50 text-accent-600',
  accepted: 'bg-blue-50 text-blue-600',
  dispatched: 'bg-indigo-50 text-indigo-600',
  delivered: 'bg-emerald-50 text-emerald-600',
  rejected: 'bg-red-50 text-red-500',
  cancelled: 'bg-navy-100 text-navy-500',
};

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { count, total } = useCart();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/customer/dashboard-stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Could not load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const itemsSummary = (items) => (items.length === 1 ? items[0].name : `${items[0].name} + ${items.length - 1} more`);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-navy-900">Hi {user?.name?.split(' ')[0]}, welcome back 👋</h1>
        <p className="text-sm text-navy-500 mt-1">Here&apos;s what&apos;s happening with your projects today.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ShoppingCart} label="Items in Cart" value={count} />
        <StatCard icon={IndianRupee} label="Cart Value" value={`₹${total.toLocaleString('en-IN')}`} />
        <StatCard icon={ClipboardList} label="Active Orders" value={loading ? '—' : stats?.pendingOrders ?? 0} />
        <StatCard icon={Heart} label="Wishlist Items" value={loading ? '—' : stats?.wishlistCount ?? 0} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Recent Orders</h2>
            <Link to="/customer/orders" className="text-xs font-semibold text-accent-500 flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : !stats?.recentOrders || stats.recentOrders.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No orders yet" description="Your recent orders will show up here." />
          ) : (
            <div className="space-y-3">
              {stats.recentOrders.map((o) => (
                <div key={o._id} className="flex items-center justify-between border border-navy-100 rounded-lg p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900 truncate">{itemsSummary(o.items)}</p>
                    <p className="text-xs text-navy-400 mt-0.5">#{o.orderNumber} · {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${statusColor[o.status]}`}>{o.status}</span>
                    <p className="text-sm font-semibold text-navy-900 mt-1">₹{o.total.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-navy-900">Recommended</h2>
            <Package className="w-4 h-4 text-accent-500" />
          </div>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : !stats?.recommended || stats.recommended.length === 0 ? (
            <EmptyState icon={Package} title="No products yet" />
          ) : (
            <div className="space-y-3">
              {stats.recommended.map((p) => (
                <div key={p._id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-navy-50 overflow-hidden shrink-0">
                    {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900 truncate">{p.name}</p>
                    <p className="text-xs text-accent-600 font-semibold">₹{p.price}/{p.unit}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link to="/customer/products" className="btn-primary w-full justify-center !shadow-none mt-5 !py-2.5 text-sm">
            Browse Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
