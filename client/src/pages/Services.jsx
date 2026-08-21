import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, BadgeCheck, Handshake as HandshakeIcon, Package, Award, Headphones, ClipboardCheck, ArrowRight, Phone, Mail, LifeBuoy } from 'lucide-react';
import PageHero from '../components/common/PageHero';

const features = [
  { icon: ShieldCheck, label: 'Quality Assured' },
  { icon: Award, label: 'Expert Support' },
  { icon: Truck, label: 'Timely Delivery' },
  { icon: BadgeCheck, label: 'Trusted Service' },
];

const services = [
  { icon: Package, title: 'Wide Range of Building Materials', desc: 'Get everything you need for construction under one roof. Cement, steel, bricks, sand, tiles and more.' },
  { icon: Award, title: 'Premium Quality Products', desc: 'We ensure all our products meet industry standards and deliver long-lasting performance.' },
  { icon: Truck, title: 'Timely & Reliable Delivery', desc: 'On-time delivery across cities to keep your project on track, every time.' },
  { icon: Headphones, title: 'Expert Advice & Support', desc: 'Our experienced team is always ready to guide you in choosing the right materials.' },
  { icon: ClipboardCheck, title: 'Competitive Pricing', desc: 'Best quality materials at the most competitive prices to fit your budget.' },
  { icon: HandshakeIcon, title: 'Bulk Supply & B2B Solutions', desc: 'Special pricing and dedicated support for contractors, builders and businesses.' },
];

export default function Services() {
  return (
    <div>
      <PageHero
        eyebrow="Our Services"
        titleLine1="COMPLETE SOLUTIONS."
        titleLine2="STRONGER TOGETHER."
        description="We provide end-to-end solutions for all your construction needs with quality materials, expert guidance, and reliable support."
        features={features}
        bgImage="https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1600&auto=format&fit=crop"
      />

      <section className="container-app py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="eyebrow mb-3">What We Offer</p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 mb-3">Our Services</h2>
          <p className="text-navy-500">From high-quality building materials to reliable delivery and expert support, we offer complete solutions to help you build better, faster and stronger.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s) => (
            <div key={s.title} className="feature-card">
              <div className="icon-badge"><s.icon className="w-6 h-6" /></div>
              <h3 className="font-display font-semibold text-navy-900 mb-2">{s.title}</h3>
              <p className="text-sm text-navy-500 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-strip">
        <div className="container-app py-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-accent-500/20 text-accent-500 flex items-center justify-center shrink-0">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <p className="text-white font-semibold text-lg">
              We are here to support <span className="text-accent-500">your building journey.</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-8 text-white/90 text-sm">
            <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-accent-500" /><div><p className="text-navy-400 text-xs">Call Us Now</p><p className="font-semibold">+91 98765 43210</p></div></div>
            <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-accent-500" /><div><p className="text-navy-400 text-xs">Email Us</p><p className="font-semibold">info@buildright.com</p></div></div>
          </div>
          <Link to="/get-quote" className="btn-primary shrink-0">GET A QUOTE <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </section>
    </div>
  );
}
