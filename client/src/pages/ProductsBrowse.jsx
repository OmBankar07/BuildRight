import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/product/ProductCard';

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl2 shadow-card overflow-hidden animate-pulse">
      <div className="h-40 bg-navy-100" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-2/3 bg-navy-100 rounded" />
        <div className="h-3 w-1/2 bg-navy-100 rounded" />
      </div>
    </div>
  );
}

function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 py-6">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="px-4 py-2 rounded-lg border border-navy-200 text-sm text-navy-600 disabled:opacity-40 hover:bg-navy-50"
      >
        Previous
      </button>
      <span className="text-sm text-navy-500">Page {page} of {totalPages}</span>
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className="px-4 py-2 rounded-lg border border-navy-200 text-sm text-navy-600 disabled:opacity-40 hover:bg-navy-50"
      >
        Next
      </button>
    </div>
  );
}

// Public, unauthenticated product catalog — "VIEW ALL PRODUCTS" on the
// marketing Products page used to link here (/products/browse) with no
// route behind it at all, a real 404. Anyone can browse and add to cart
// here without an account; only checkout itself requires signing in.
export default function ProductsBrowse() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('newest');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [wishlistIds, setWishlistIds] = useState(new Set());

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
    if (user?.role === 'customer') {
      api.get('/customer/wishlist').then(({ data }) => setWishlistIds(new Set(data.data.map((p) => p._id)))).catch(() => {});
    }
  }, [user]);

  const load = useCallback((page = 1) => {
    setLoading(true);
    api
      .get('/products', { params: { page, q: search || undefined, category: categoryId || undefined, sort } })
      .then(({ data }) => { setProducts(data.data); setMeta(data.meta); })
      .catch(() => toast.error('Could not load products'))
      .finally(() => setLoading(false));
  }, [search, categoryId, sort]);

  useEffect(() => {
    const t = setTimeout(() => load(1), 300);
    return () => clearTimeout(t);
  }, [load]);

  const toggleWishlist = async (product) => {
    if (!user) {
      toast('Sign in to save items to your wishlist', { icon: '💡' });
      return;
    }
    if (user.role !== 'customer') return;
    const inWishlist = wishlistIds.has(product._id);
    setWishlistIds((prev) => {
      const next = new Set(prev);
      inWishlist ? next.delete(product._id) : next.add(product._id);
      return next;
    });
    try {
      if (inWishlist) await api.delete(`/customer/wishlist/${product._id}`);
      else { await api.post(`/customer/wishlist/${product._id}`); toast.success('Added to wishlist'); }
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  const handleAddToCart = (p) => {
    addItem({ ...p, image: p.images?.[0] });
    toast.success(`${p.name} added to cart`);
  };

  return (
    <div className="container-app py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-navy-900">All Products</h1>
          <p className="text-sm text-navy-500 mt-1">Browse the full BuildRight catalog — no account needed to look around.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brands..."
            className="w-full border border-navy-200 rounded-lg pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl2 shadow-card p-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryId('')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              categoryId === '' ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-600 hover:bg-navy-100'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => setCategoryId(c._id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                categoryId === c._id ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-600 hover:bg-navy-100'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-navy-500">
          <SlidersHorizontal className="w-4 h-4" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-navy-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl2 shadow-card p-16 text-center">
          <Search className="w-10 h-10 text-navy-300 mx-auto mb-3" />
          <p className="font-display font-semibold text-navy-900">No products found</p>
          <p className="text-sm text-navy-400 mt-1">Try a different search term or category.</p>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                inWishlist={wishlistIds.has(p._id)}
                onToggleWishlist={toggleWishlist}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} onChange={load} />
        </>
      )}

      {!user && (
        <p className="text-center text-sm text-navy-400 mt-4">
          <Link to="/login" className="text-accent-500 font-semibold hover:underline">Sign in</Link> to save items, track orders, and check out.
        </p>
      )}
    </div>
  );
}
