import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import EmptyState from '../shared/EmptyState';
import { SkeletonGridCard } from '../shared/Skeleton';

export default function CustomerCategories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.data))
      .catch(() => toast.error('Could not load categories'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Categories</h1>

      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonGridCard key={i} />)}
        </div>
      )}

      {!loading && categories.length === 0 && (
        <div className="bg-white rounded-xl2 shadow-card"><EmptyState icon={Icons.Package} title="No categories yet" /></div>
      )}

      {!loading && categories.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((c) => {
            const Icon = Icons[c.icon] || Icons.Package;
            return (
              <button
                key={c._id}
                onClick={() => navigate(`/customer/products?category=${c._id}`)}
                className="relative rounded-xl2 overflow-hidden h-36 shadow-card hover:shadow-card-hover transition-all text-left group"
              >
                {c.image ? (
                  <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-950" />
                )}
                <div className="absolute inset-0 bg-navy-950/60" />
                <div className="relative h-full flex flex-col justify-end p-4">
                  <div className="w-9 h-9 rounded-full bg-accent-500 flex items-center justify-center mb-2">
                    <Icon className="w-4 h-4 text-navy-950" />
                  </div>
                  <p className="text-white font-semibold">{c.name}</p>
                  <p className="text-navy-300 text-xs">{c.productCount ?? 0} products</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
