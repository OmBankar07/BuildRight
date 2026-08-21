import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, MapPin, Package, ArrowLeft, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useCart } from '../context/CartContext';

export default function SupplierProfilePublic() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api.get(`/supplier/directory/${id}`)
      .then(({ data }) => setSupplier(data.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = (p) => {
    addItem({ ...p, image: p.images?.[0] });
    toast.success(`${p.name} added to cart`);
  };

  if (loading) {
    return <div className="container-app py-16 text-center text-navy-400">Loading supplier...</div>;
  }

  if (notFound || !supplier) {
    return (
      <div className="container-app py-16 text-center">
        <p className="font-display font-semibold text-navy-900 text-lg">Supplier not found</p>
        <p className="text-sm text-navy-400 mt-1">This supplier may no longer be active on BuildRight.</p>
        <Link to="/suppliers/directory" className="text-accent-500 font-semibold text-sm mt-4 inline-block hover:underline">
          ← Back to all suppliers
        </Link>
      </div>
    );
  }

  return (
    <div className="container-app py-10">
      <Link to="/suppliers/directory" className="flex items-center gap-1.5 text-sm text-navy-500 hover:text-accent-500 mb-6">
        <ArrowLeft className="w-4 h-4" /> All Suppliers
      </Link>

      <div className="bg-white rounded-xl2 shadow-card p-6 flex flex-col sm:flex-row sm:items-center gap-5 mb-8">
        <div className="w-20 h-20 rounded-full bg-navy-900 text-white flex items-center justify-center text-2xl font-bold overflow-hidden shrink-0">
          {supplier.avatar ? <img src={supplier.avatar} alt="" className="w-full h-full object-cover" /> : supplier.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-display font-bold text-navy-900">{supplier.companyName || supplier.name}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-navy-500">
            <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-accent-500 text-accent-500" /> {supplier.rating > 0 ? supplier.rating.toFixed(1) : 'New supplier'}</span>
            {supplier.city && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {supplier.city}{supplier.state ? `, ${supplier.state}` : ''}</span>}
            <span className="flex items-center gap-1"><Package className="w-4 h-4" /> {supplier.products.length} products listed</span>
          </div>
        </div>
      </div>

      <h2 className="font-display font-semibold text-navy-900 text-lg mb-4">Products from {supplier.companyName || supplier.name}</h2>

      {supplier.products.length === 0 ? (
        <div className="bg-white rounded-xl2 shadow-card p-12 text-center text-navy-400">
          This supplier hasn&apos;t listed any products yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {supplier.products.map((p) => (
            <div key={p._id} className="bg-white rounded-xl2 shadow-card overflow-hidden group">
              <div className="h-36 bg-navy-50 overflow-hidden">
                {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />}
              </div>
              <div className="p-4">
                <p className="text-[11px] text-accent-500 font-semibold uppercase tracking-wide">{p.category?.name}</p>
                <p className="font-medium text-navy-900 text-sm mt-1 line-clamp-2 h-10">{p.name}</p>
                <div className="flex items-center justify-between mt-3">
                  <p className="font-display font-bold text-navy-900">₹{p.price}<span className="text-xs font-normal text-navy-400">/{p.unit}</span></p>
                  <button onClick={() => handleAddToCart(p)} className="w-9 h-9 rounded-lg bg-accent-500 hover:bg-accent-600 text-white flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
