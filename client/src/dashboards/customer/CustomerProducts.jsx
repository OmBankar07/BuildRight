import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import EmptyState from '../shared/EmptyState';
import Pagination from '../shared/Pagination';
import { SkeletonGridCard } from '../shared/Skeleton';
import ProductCard from '../../components/product/ProductCard';

export default function CustomerProducts() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState('newest');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const { addItem } = useCart();

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data)).catch(() => {});
    api.get('/customer/wishlist').then(({ data }) => setWishlistIds(new Set(data.data.map((p) => p._id)))).catch(() => {});
  }, []);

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
    const inWishlist = wishlistIds.has(product._id);
    setWishlistIds((prev) => {
      const next = new Set(prev);
      inWishlist ? next.delete(product._id) : next.add(product._id);
      return next;
    });
    try {
      if (inWishlist) {
        await api.delete(`/customer/wishlist/${product._id}`);
      } else {
        await api.post(`/customer/wishlist/${product._id}`);
        toast.success('Added to wishlist');
      }
    } catch {
      toast.error('Could not update wishlist');
      setWishlistIds((prev) => {
        const revert = new Set(prev);
        inWishlist ? revert.add(product._id) : revert.delete(product._id);
        return revert;
      });
    }
  };

  const handleAddToCart = (p) => {
    addItem({ ...p, image: p.images?.[0] });
    toast.success(`${p.name} added to cart`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-display font-bold text-navy-900">Products</h1>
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-xl2 shadow-card p-4">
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

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonGridCard key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-xl2 shadow-card">
          <EmptyState icon={Search} title="No products found" description="Try a different search term or category." />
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
    </div>
  );
}
