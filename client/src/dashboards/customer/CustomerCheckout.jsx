import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, CreditCard, Loader2, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

/**
 * Order creation itself is real — this hits POST /api/orders, which validates
 * stock server-side, decrements it, and writes a real Order + Payment record.
 * The Razorpay step is the one piece still simulated: there's no live gateway
 * wired in (needs real API keys), so the order is created with paymentMethod
 * 'razorpay' and the backend marks it paid immediately rather than collecting
 * a real payment. Swap-in point for a real gateway is order.controller.js.
 */
export default function CustomerCheckout() {
  const { items, total, clearCart } = useCart();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [paying, setPaying] = useState(false);
  const navigate = useNavigate();
  const deliveryFee = total === 0 ? 0 : total >= 5000 ? 0 : 150;
  const grandTotal = total + deliveryFee;

  const onSubmit = async (form) => {
    setPaying(true);
    try {
      await api.post('/orders', {
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        shippingAddress: { line1: form.line1, city: form.city, state: form.state, pincode: form.pincode, phone: form.phone },
        paymentMethod: 'razorpay',
      });
      toast.success('Payment successful! Order placed.');
      clearCart();
      navigate('/customer/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order — please try again');
    } finally {
      setPaying(false);
    }
  };

  if (items.length === 0) {
    return <p className="text-center text-navy-500 py-16">Your cart is empty — add products before checking out.</p>;
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-display font-bold text-navy-900">Checkout</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-xl2 shadow-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-accent-500" />
              <h2 className="font-display font-semibold text-navy-900">Delivery Address</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input {...register('line1', { required: true })} placeholder="Address Line" className="sm:col-span-2 border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
              <input {...register('city', { required: true })} placeholder="City" className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
              <input {...register('state', { required: true })} placeholder="State" className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
              <input {...register('pincode', { required: true })} placeholder="Pincode" className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
              <input {...register('phone', { required: true })} placeholder="Contact Phone" className="border border-navy-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500" />
            </div>
            {(errors.line1 || errors.city || errors.state || errors.pincode || errors.phone) && (
              <p className="text-xs text-red-500 mt-2">Please fill in all address fields</p>
            )}
          </div>

          <div className="bg-white rounded-xl2 shadow-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-4 h-4 text-accent-500" />
              <h2 className="font-display font-semibold text-navy-900">Payment Method</h2>
            </div>
            <label className="flex items-center gap-3 border border-accent-500 bg-accent-50 rounded-lg p-3 cursor-pointer">
              <input type="radio" defaultChecked readOnly className="accent-accent-500" />
              <div>
                <p className="text-sm font-medium text-navy-900">Razorpay (Cards / UPI / Netbanking)</p>
                <p className="text-xs text-navy-500">Secure payment powered by Razorpay</p>
              </div>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-5 h-fit">
          <h2 className="font-display font-semibold text-navy-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm mb-4">
            {items.map((i) => (
              <div key={i.productId} className="flex justify-between text-navy-500">
                <span className="truncate pr-2">{i.name} × {i.qty}</span>
                <span className="shrink-0">₹{(i.price * i.qty).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-navy-100 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-navy-500"><span>Subtotal</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-navy-500"><span>Delivery Fee</span><span>{deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}</span></div>
            <div className="flex justify-between font-semibold text-navy-900 text-base"><span>Total</span><span>₹{grandTotal.toLocaleString('en-IN')}</span></div>
          </div>
          <button type="submit" disabled={paying} className="btn-primary w-full justify-center !shadow-none mt-5 disabled:opacity-60">
            {paying ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing Payment...</> : <>Pay ₹{grandTotal.toLocaleString('en-IN')}</>}
          </button>
          <p className="flex items-center justify-center gap-1 text-[11px] text-navy-400 mt-3">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% secure payment
          </p>
        </div>
      </form>
    </div>
  );
}
