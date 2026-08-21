import { Link } from 'react-router-dom';
import { Package, ShieldCheck, BadgeCheck, Tag, Truck, ShoppingBag, ArrowRight, Layers, Wrench, TrendingUp, PenTool, Paintbrush } from 'lucide-react';
import PageHero from '../components/common/PageHero';

const features = [
  { icon: Package, label: '1000+ Products' },
  { icon: ShieldCheck, label: 'Top Brands' },
  { icon: BadgeCheck, label: 'Quality Assured' },
  { icon: Tag, label: 'Best Price Guaranteed' },
  { icon: Truck, label: 'Fast & Reliable Delivery' },
  { icon: ShoppingBag, label: 'Bulk Order Discounts' },
];

const categories = [
  { name: 'Cement', icon: Package, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk62DLEysYcIxukyShti2qA9lULsmOuzIZAgqCVpxV0g&s=10' },
  { name: 'Steel', icon: Layers, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAMIMpI5S1YBJNs-z_oSQ5iXZrXiCpIMxgYgtVR2qcMQ&s=10' },
  { name: 'Bricks', icon: Wrench, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPwW9VezO7kNI_pbXvIYAIuHn6yIasEBPu_lkQdy33cA&s=10' },
  { name: 'Sand & Aggregates', icon: TrendingUp, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkP0tZ33yvPjGr5Op83R6ocb7KxRzwvOS4uPC4c3lcyw&s=10' },
  { name: 'Tiles', icon: PenTool, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBDIxJaZUG5Wlx3camZYFcka0KMC3UswNs_j2WWNuR5g&s=10' },
  { name: 'Paints', icon: Paintbrush, image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?q=80&w=500&auto=format&fit=crop' },
];

export default function Products() {
  return (
    <div>
      <PageHero
        eyebrow="Our Products"
        titleLine1="PREMIUM BUILDING"
        titleLine2="MATERIALS"
        description="Explore our wide range of high-quality building materials for all your construction needs."
        features={features}
        bgImage="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1600&auto=format&fit=crop"
      >
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-10 max-w-3xl">
          {categories.map((c) => (
            <Link
              key={c.name}
              to={`/products?category=${c.name.toLowerCase()}`}
              className="group relative rounded-lg overflow-hidden h-24 border border-white/20 hover:border-accent-500 transition-colors"
            >
              <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-navy-950/65" />
              <div className="relative h-full flex flex-col items-center justify-center gap-1">
                <div className="w-7 h-7 rounded-full bg-accent-500 flex items-center justify-center">
                  <c.icon className="w-3.5 h-3.5 text-navy-950" />
                </div>
                <span className="text-white text-[11px] font-semibold text-center leading-tight">{c.name}</span>
              </div>
            </Link>
          ))}
        </div>
        <Link to="/products/browse" className="btn-primary mt-8">VIEW ALL PRODUCTS <ArrowRight className="w-4 h-4" /></Link>
      </PageHero>

      {/* Product grid placeholder section — full catalog wired to backend in customer dashboard */}
      <section className="container-app py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="eyebrow mb-3">Browse Catalog</p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 mb-3">Shop by Category</h2>
          <p className="text-navy-500">Full product listing, filters, and search live inside the customer dashboard after sign-in.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((c) => (
            <div key={c.name} className="feature-card !text-left flex items-center gap-4 !p-5">
              <img src={c.image} alt={c.name} className="w-16 h-16 rounded-lg object-cover shrink-0" />
              <div>
                <p className="font-semibold text-navy-900">{c.name}</p>
                <p className="text-xs text-navy-400 mt-1">Explore top brands & bulk pricing</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
