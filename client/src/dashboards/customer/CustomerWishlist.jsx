import { useEffect, useState } from 'react';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { SkeletonCard } from '../shared/Skeleton';

export default function CustomerWishlist() {
  const { addItem } = useCart();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/customer/wishlist')
      .then(({ data }) => setWishlist(data.data))
      .catch(() => toast.error('Could not load wishlist'))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (productId) => {
    setWishlist((prev) => prev.filter((p) => p._id !== productId));
    try {
      await api.delete(`/customer/wishlist/${productId}`);
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Could not remove from wishlist');
    }
  };

  const handleAddToCart = (p) => {
    addItem({ ...p, image: p.images?.[0] });
    toast.success('Added to cart');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Wishlist ({wishlist.length})</h1>

      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlist.map((p) => (
            <div key={p._id} className="bg-white rounded-xl2 shadow-card p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg bg-navy-50 overflow-hidden shrink-0">
                {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-navy-900 text-sm truncate">{p.name}</p>
                <p className="text-accent-600 font-semibold text-sm mt-1">₹{p.price}/{p.unit}</p>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => handleAddToCart(p)} className="w-8 h-8 rounded-lg bg-accent-500 hover:bg-accent-600 text-white flex items-center justify-center">
                  <ShoppingCart className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => remove(p._id)} className="w-8 h-8 rounded-lg bg-navy-50 hover:bg-red-50 text-navy-400 hover:text-red-500 flex items-center justify-center">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {wishlist.length === 0 && (
            <div className="col-span-full text-center py-16 text-navy-400">
              <Heart className="w-10 h-10 mx-auto mb-3" />
              Your wishlist is empty.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
