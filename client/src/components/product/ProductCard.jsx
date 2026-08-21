import { useState } from 'react';
import { Star, ShoppingCart, Heart, MessageCircle, Package, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import ChatWithSupplierModal from './ChatWithSupplierModal';

// Used on every customer-facing product grid (public browse + dashboard).
// Hovering the card reveals the full product info (description, specs,
// stock, supplier) as an overlay, plus a "Chat with Supplier" entry point —
// the compact card view alone never shows enough to make a buying decision.
export default function ProductCard({ product: p, inWishlist, onToggleWishlist, onAddToCart }) {
  const { user } = useAuth();
  const [hovered, setHovered] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const supplierName = p.supplier?.supplierProfile?.companyName || p.supplier?.name || 'Supplier';
  const specs = p.specifications ? Object.entries(p.specifications) : [];

  const handleChatClick = (e) => {
    e.stopPropagation();
    if (!user) {
      toast('Sign in to chat with the supplier', { icon: '💬' });
      return;
    }
    if (user.role !== 'customer') {
      toast('Only customer accounts can message suppliers');
      return;
    }
    setChatOpen(true);
  };

  return (
    <div
      className="relative bg-white rounded-xl2 shadow-card hover:shadow-card-hover transition-all overflow-hidden group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative h-40 overflow-hidden bg-navy-50">
        {p.images?.[0] && (
          <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        )}
        <button
          onClick={() => onToggleWishlist(p)}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-navy-500 hover:text-red-500 z-10"
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
        {p.stock === 0 && (
          <span className="absolute bottom-2 left-2 bg-navy-900/80 text-white text-[10px] font-semibold px-2 py-1 rounded">
            Out of stock
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="text-[11px] text-accent-500 font-semibold uppercase tracking-wide">{p.category?.name}</p>
        <p className="font-medium text-navy-900 text-sm mt-1 line-clamp-2 h-10">{p.name}</p>
        <div className="flex items-center gap-1 mt-1">
          <Star className="w-3.5 h-3.5 fill-accent-500 text-accent-500" />
          <span className="text-xs text-navy-500">{p.ratingAvg?.toFixed(1) || 'New'} · {supplierName}</span>
        </div>
        <div className="flex items-center justify-between mt-3">
          <p className="font-display font-bold text-navy-900">
            ₹{p.price}<span className="text-xs font-normal text-navy-400">/{p.unit}</span>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleChatClick}
              title="Chat with supplier"
              className="w-9 h-9 rounded-lg bg-navy-50 hover:bg-navy-100 text-navy-600 flex items-center justify-center transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => onAddToCart(p)}
              className="w-9 h-9 rounded-lg bg-accent-500 hover:bg-accent-600 text-white flex items-center justify-center transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hover reveal — full product info, no click-through needed */}
      <div
        className={`absolute inset-0 bg-navy-950/95 text-white p-4 flex flex-col transition-opacity duration-200 z-20 ${
          hovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <p className="font-display font-semibold text-sm pr-6">{p.name}</p>
        {p.brand && <p className="text-[11px] text-accent-400 mt-0.5">{p.brand}</p>}

        <div className="flex-1 overflow-y-auto mt-2 pr-1 space-y-2 text-xs text-navy-100">
          <p className="leading-relaxed">{p.description}</p>

          {specs.length > 0 && (
            <div className="border-t border-white/10 pt-2 space-y-1">
              {specs.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <span className="text-navy-300">{k}</span>
                  <span className="text-white font-medium text-right">{v}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-white/10 pt-2 grid grid-cols-2 gap-y-1">
            <span className="text-navy-300 flex items-center gap-1"><Tag className="w-3 h-3" /> Unit</span>
            <span className="text-right">{p.unit}</span>
            <span className="text-navy-300 flex items-center gap-1"><Package className="w-3 h-3" /> Stock</span>
            <span className="text-right">{p.stock > 0 ? `${p.stock} available` : 'Out of stock'}</span>
            <span className="text-navy-300">Sold by</span>
            <span className="text-right">{supplierName}</span>
            <span className="text-navy-300">Rating</span>
            <span className="text-right">{p.ratingAvg ? `${p.ratingAvg.toFixed(1)} (${p.ratingCount})` : 'No ratings yet'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3 mt-2 border-t border-white/10">
          <p className="font-display font-bold flex-1 text-sm">
            ₹{p.price}<span className="text-[11px] font-normal text-navy-300">/{p.unit}</span>
          </p>
          <button
            onClick={handleChatClick}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Chat
          </button>
          <button
            onClick={() => onAddToCart(p)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent-500 hover:bg-accent-600 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      <ChatWithSupplierModal open={chatOpen} onClose={() => setChatOpen(false)} supplier={p.supplier} product={p} />
    </div>
  );
}
