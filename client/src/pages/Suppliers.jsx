import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, BadgeCheck, Handshake, ArrowRight, Building2, Package, MapPin, Star } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import StatsBar from '../components/common/StatsBar';

const features = [
  { icon: ShieldCheck, label: 'Verified Suppliers' },
  { icon: Truck, label: 'On-Time Delivery' },
  { icon: BadgeCheck, label: 'Quality Assurance' },
  { icon: Handshake, label: 'Strong Partnerships' },
];

const stats = [
  { icon: Building2, value: '250+', label: 'Verified Suppliers' },
  { icon: Package, value: '20+', label: 'Product Categories' },
  { icon: MapPin, value: '50+', label: 'Cities Covered' },
  { icon: Truck, value: '98%', label: 'On-Time Delivery' },
  { icon: Star, value: '4.8/5', label: 'Supplier Rating' },
];

const partners = ['UltraTech Cement', 'JSW Steel', 'ACC', 'Tata Tiscon', 'Astral Pipes', 'Berger', 'Finolex'];

export default function Suppliers() {
  return (
    <div>
      <PageHero
        eyebrow="Our Suppliers"
        titleLine1="TRUSTED SUPPLIERS."
        titleLine2="QUALITY ASSURED."
        description="We partner with verified and reliable suppliers to bring you the best quality materials at the best prices."
        features={features}
        bgImage="https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1600&auto=format&fit=crop"
      >
        <div className="flex flex-wrap gap-4">
          <Link to="/register?role=supplier" className="btn-primary">BECOME A SUPPLIER <ArrowRight className="w-4 h-4" /></Link>
          <Link to="/suppliers/directory" className="btn-secondary">VIEW SUPPLIERS <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </PageHero>

      <StatsBar stats={stats} />

      {/* Trusted partners */}
      <section className="container-app pt-24 pb-20">
        <p className="text-center text-navy-400 text-sm font-semibold tracking-widest uppercase mb-8">Our Trusted Partners</p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {partners.map((p) => (
            <span key={p} className="text-navy-700 font-display font-bold text-lg opacity-70 hover:opacity-100 transition-opacity">
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* Become a supplier CTA */}
      <section className="bg-navy-50/60 py-20">
        <div className="container-app grid lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-xl2 overflow-hidden shadow-card-hover order-2 lg:order-1">
            <img
              src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=1000&auto=format&fit=crop"
              alt="Supplier handshake"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow mb-3">Partner With Us</p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 mb-5">
              Grow Your Business <span className="text-accent-500">With BuildRight</span>
            </h2>
            <p className="text-navy-500 leading-relaxed mb-8">
              Join our network of verified suppliers and reach thousands of contractors, builders, and homeowners across 50+ cities. Get access to our supplier dashboard for inventory, orders, and analytics.
            </p>
            <Link to="/register?role=supplier" className="btn-primary">APPLY AS SUPPLIER <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
