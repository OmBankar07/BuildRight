import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CustomerCart() {
  const { items, updateQty, removeItem, total } = useCart();
  const navigate = useNavigate();
  const deliveryFee = total === 0 ? 0 : total >= 5000 ? 0 : 150;

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl2 shadow-card p-16 text-center">
        <ShoppingBag className="w-12 h-12 text-navy-300 mx-auto mb-4" />
        <h2 className="font-display font-semibold text-navy-900 mb-2">Your cart is empty</h2>
        <p className="text-sm text-navy-500 mb-6">Browse our catalog and add materials to get started.</p>
        <Link to="../products" className="btn-primary">Browse Products <ArrowRight className="w-4 h-4" /></Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Cart ({items.length})</h1>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {items.map((i) => (
            <div key={i.productId} className="bg-white rounded-xl2 shadow-card p-4 flex items-center gap-4">
              <img src={i.image} alt={i.name} className="w-16 h-16 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-navy-900 text-sm truncate">{i.name}</p>
                <p className="text-accent-600 font-semibold text-sm mt-1">₹{i.price.toLocaleString('en-IN')}</p>
              </div>
              <div className="flex items-center gap-2 border border-navy-200 rounded-lg">
                <button onClick={() => updateQty(i.productId, i.qty - 1)} className="p-2 text-navy-500 hover:text-accent-500"><Minus className="w-3.5 h-3.5" /></button>
                <span className="text-sm font-medium w-6 text-center">{i.qty}</span>
                <button onClick={() => updateQty(i.productId, i.qty + 1)} className="p-2 text-navy-500 hover:text-accent-500"><Plus className="w-3.5 h-3.5" /></button>
              </div>
              <button onClick={() => removeItem(i.productId)} className="text-navy-400 hover:text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5 h-fit">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-navy-500"><span>Subtotal</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-navy-500"><span>Delivery Fee</span><span>₹{deliveryFee}</span></div>
            <div className="border-t border-navy-100 pt-2 flex justify-between font-semibold text-navy-900">
              <span>Total</span><span>₹{(total + deliveryFee).toLocaleString('en-IN')}</span>
            </div>
          </div>
          <button onClick={() => navigate('../checkout')} className="btn-primary w-full justify-center !shadow-none mt-5">
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
