import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, Truck, BadgeCheck, Headphones, ArrowRight, Package, Users2, Award,
  Layers, Wrench, PenTool, TrendingUp,
} from 'lucide-react';
import StatsBar from '../components/common/StatsBar';

const heroFeatures = [
  { icon: ShieldCheck, label: 'PREMIUM QUALITY' },
  { icon: Truck, label: 'FAST & RELIABLE DELIVERY' },
  { icon: BadgeCheck, label: 'BEST PRICE GUARANTEE' },
  { icon: Headphones, label: 'EXPERT SUPPORT' },
];

const stats = [
  { icon: Package, value: '1000+', label: 'Products' },
  { icon: Users2, value: '500+', label: 'Happy Customers' },
  { icon: Truck, value: '50+', label: 'Cities Served' },
  { icon: Award, value: '10+', label: 'Years Experience' },
];

const categories = [
  { name: 'Cement', icon: Package, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk62DLEysYcIxukyShti2qA9lULsmOuzIZAgqCVpxV0g&s=10' },
  { name: 'Steel', icon: Layers, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAMIMpI5S1YBJNs-z_oSQ5iXZrXiCpIMxgYgtVR2qcMQ&s=10' },
  { name: 'Bricks', icon: Wrench, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPwW9VezO7kNI_pbXvIYAIuHn6yIasEBPu_lkQdy33cA&s=10' },
  { name: 'Sand & Aggregates', icon: TrendingUp, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkP0tZ33yvPjGr5Op83R6ocb7KxRzwvOS4uPC4c3lcyw&s=10' },
  { name: 'Tiles', icon: PenTool, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBDIxJaZUG5Wlx3camZYFcka0KMC3UswNs_j2WWNuR5g&s=10' },
];

export default function Home() {
  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 hero-zoom-bg"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1600&auto=format&fit=crop)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div
          className="absolute inset-0"
          style={{ backgroundImage: 'linear-gradient(100deg, rgba(6,13,31,0.95) 0%, rgba(6,13,31,0.88) 35%, rgba(6,13,31,0.25) 80%)' }}
        />
        <div className="container-app pt-16 sm:pt-20 pb-24 sm:pb-28 relative">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-navy-300 text-xs sm:text-sm font-semibold tracking-widest uppercase border-l-4 border-accent-500 pl-3 mb-6">
            Your Trusted Source for Quality Building Materials
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold leading-[1.05] max-w-2xl"
          >
            <span className="text-white block">BUILD BETTER.</span>
            <span className="text-accent-500 block">BUILD STRONGER.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-navy-200 max-w-lg mt-6 mb-8 leading-relaxed">
            We supply premium building materials at the best prices with reliable delivery and exceptional service.
          </motion.p>

          <div className="flex flex-wrap gap-x-8 gap-y-4 mb-10">
            {heroFeatures.map((f) => (
              <div key={f.label} className="hero-feature">
                <f.icon className="w-5 h-5 text-accent-500" />
                <span className="tracking-wide">{f.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4">
            <Link to="/products" className="btn-primary">SHOP MATERIALS <ArrowRight className="w-4 h-4" /></Link>
            <Link to="/get-quote" className="btn-secondary">GET A QUOTE <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>

      <StatsBar stats={stats} />

      {/* CATEGORY STRIP */}
      <section className="container-app pt-20 pb-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="eyebrow mb-3">What We Offer</p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 mb-3">Premium Building Materials</h2>
          <p className="text-navy-500">Explore our wide range of high-quality building materials for all your construction needs.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          {categories.map((c) => (
            <Link
              key={c.name}
              to="/products"
              className="group relative rounded-xl2 overflow-hidden h-40 shadow-card hover:shadow-card-hover transition-all"
            >
              <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-navy-950/60 group-hover:bg-navy-950/70 transition-colors" />
              <div className="relative h-full flex flex-col items-center justify-center gap-2 text-white">
                <div className="w-10 h-10 rounded-full bg-accent-500 flex items-center justify-center">
                  <c.icon className="w-5 h-5" />
                </div>
                <span className="font-semibold text-sm text-center px-2">{c.name}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link to="/products" className="btn-primary bg-navy-900 hover:bg-navy-800 !shadow-none">
            VIEW ALL PRODUCTS <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-navy-50/60 py-20">
        <div className="container-app grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="eyebrow mb-3">Why Choose BuildRight</p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 mb-5">
              Building Relationships. <span className="text-accent-500">Building Trust.</span>
            </h2>
            <p className="text-navy-500 leading-relaxed mb-8">
              BuildRight is a leading supplier of premium building materials, committed to quality, reliability, and customer satisfaction. We connect builders, contractors, and homeowners with the best materials to build a stronger tomorrow.
            </p>
            <div className="grid grid-cols-2 gap-5">
              {['Quality Assured', 'Customer Focused', 'Trusted Partners', 'On-Time Delivery'].map((t) => (
                <div key={t} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-accent-50 text-accent-500 flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-4 h-4" />
                  </div>
                  <span className="text-navy-800 font-medium text-sm">{t}</span>
                </div>
              ))}
            </div>
            <Link to="/about" className="btn-outline-navy mt-8">Learn More About Us <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="rounded-xl2 overflow-hidden shadow-card-hover">
            <img
              src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1000&auto=format&fit=crop"
              alt="Construction team"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="cta-strip">
        <div className="container-app py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-white font-semibold text-lg">
              We are here to support <span className="text-accent-500">your building journey.</span>
            </p>
          </div>
          <Link to="/get-quote" className="btn-primary shrink-0">GET A QUOTE <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>
    </div>
  );
}
