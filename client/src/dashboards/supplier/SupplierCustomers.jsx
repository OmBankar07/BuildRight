import { useEffect, useState } from 'react';
import { Users2, Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import { SkeletonRow } from '../shared/Skeleton';

export default function SupplierCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/supplier/customers')
      .then(({ data }) => setCustomers(data.data))
      .catch(() => toast.error('Could not load customers'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Customers</h1>
      <p className="text-sm text-navy-500 -mt-3">Everyone who has ordered your products.</p>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-navy-400 uppercase border-b border-navy-100">
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Orders</th>
                <th className="px-4 py-3 font-semibold">Total Spent</th>
                <th className="px-4 py-3 font-semibold">Last Order</th>
              </tr>
            </thead>
            <tbody>
              {loading && Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={5}><SkeletonRow cols={5} /></td></tr>
              ))}
              {!loading && customers.length === 0 && (
                <tr><td colSpan={5}><EmptyState icon={Users2} title="No customers yet" description="Once someone orders your products, they'll show up here." /></td></tr>
              )}
              {!loading && customers.map((c) => (
                <tr key={c._id} className="border-b border-navy-50 last:border-0 hover:bg-navy-50/40">
                  <td className="px-4 py-3 font-medium text-navy-900">{c.customer?.name}</td>
                  <td className="px-4 py-3 text-navy-500 text-xs">
                    <p className="flex items-center gap-1.5"><Mail className="w-3 h-3" /> {c.customer?.email}</p>
                    {c.customer?.phone && <p className="flex items-center gap-1.5 mt-0.5"><Phone className="w-3 h-3" /> {c.customer.phone}</p>}
                  </td>
                  <td className="px-4 py-3 text-navy-600">{c.totalOrders}</td>
                  <td className="px-4 py-3 font-semibold text-accent-600">₹{c.totalSpent.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-navy-500 text-xs">{new Date(c.lastOrderAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
