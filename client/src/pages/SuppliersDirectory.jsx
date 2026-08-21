import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, Package, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

// Public directory of approved suppliers — "VIEW SUPPLIERS" on the
// Suppliers marketing page used to link to /suppliers/directory with no
// route behind it, a real 404.
export default function SuppliersDirectory() {
  const [search, setSearch] = useState('');
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });

  const load = useCallback((page = 1) => {
    setLoading(true);
    api.get('/supplier/directory', { params: { page, q: search || undefined } })
      .then(({ data }) => { setSuppliers(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load suppliers'))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="container-app py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-navy-900">Verified Suppliers</h1>
          <p className="text-sm text-navy-500 mt-1">Every supplier here has been reviewed and approved by BuildRight.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers or companies..."
            className="w-full border border-navy-200 rounded-lg pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl2 shadow-card p-5 animate-pulse space-y-3">
              <div className="h-12 w-12 rounded-full bg-navy-100" />
              <div className="h-3 w-2/3 bg-navy-100 rounded" />
              <div className="h-3 w-1/2 bg-navy-100 rounded" />
            </div>
          ))}
        </div>
      ) : suppliers.length === 0 ? (
        <div className="bg-white rounded-xl2 shadow-card p-16 text-center">
          <Building2 className="w-10 h-10 text-navy-300 mx-auto mb-3" />
          <p className="font-display font-semibold text-navy-900">No suppliers found</p>
          <p className="text-sm text-navy-400 mt-1">Try a different search term.</p>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {suppliers.map((s) => (
              <Link
                key={s._id}
                to={`/suppliers/directory/${s._id}`}
                className="bg-white rounded-xl2 shadow-card hover:shadow-card-hover transition-all p-5 block"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-navy-900 text-white flex items-center justify-center font-bold overflow-hidden shrink-0">
                    {s.avatar ? <img src={s.avatar} alt="" className="w-full h-full object-cover" /> : s.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-navy-900 truncate">{s.companyName || s.name}</p>
                    <div className="flex items-center gap-1 text-xs text-navy-500">
                      <Star className="w-3 h-3 fill-accent-500 text-accent-500" />
                      {s.rating > 0 ? s.rating.toFixed(1) : 'New'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 text-xs text-navy-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {s.city ? `${s.city}${s.state ? ', ' + s.state : ''}` : 'Location not set'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Package className="w-3.5 h-3.5" /> {s.productCount} products
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 py-6">
              <button disabled={meta.page <= 1} onClick={() => load(meta.page - 1)} className="px-4 py-2 rounded-lg border border-navy-200 text-sm text-navy-600 disabled:opacity-40 hover:bg-navy-50">Previous</button>
              <span className="text-sm text-navy-500">Page {meta.page} of {meta.totalPages}</span>
              <button disabled={meta.page >= meta.totalPages} onClick={() => load(meta.page + 1)} className="px-4 py-2 rounded-lg border border-navy-200 text-sm text-navy-600 disabled:opacity-40 hover:bg-navy-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
