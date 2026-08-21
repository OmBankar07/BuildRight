import { ShieldCheck, Users2, Handshake, HardHat, Building2, Package, MapPin, Award, ScrollText, Sparkles, TrendingUp } from 'lucide-react';
import PageHero from '../components/common/PageHero';
import StatsBar from '../components/common/StatsBar';

const features = [
  { icon: ShieldCheck, label: 'Quality Assured' },
  { icon: Users2, label: 'Customer Focused' },
  { icon: Handshake, label: 'Trusted Partners' },
  { icon: HardHat, label: 'Building a Better Tomorrow' },
];

const stats = [
  { icon: Building2, value: '10+', label: 'Years of Experience' },
  { icon: Users2, value: '5000+', label: 'Happy Customers' },
  { icon: Package, value: '1000+', label: 'Quality Products' },
  { icon: MapPin, value: '50+', label: 'Cities Served' },
  { icon: Award, value: '100%', label: 'Commitment' },
];

const values = [
  { icon: ScrollText, title: 'Integrity', desc: 'We believe in honesty, transparency, and ethical business.' },
  { icon: Users2, title: 'Quality', desc: 'We source and supply only the best materials that meet industry standards.' },
  { icon: TrendingUp, title: 'Reliability', desc: 'On-time delivery and consistent service you can count on.' },
  { icon: Sparkles, title: 'Excellence', desc: 'We strive for excellence in every product and interaction.' },
];

export default function About() {
  return (
    <div>
      <PageHero
        eyebrow="About Us"
        titleLine1="BUILDING RELATIONSHIPS."
        titleLine2="BUILDING TRUST."
        description="BuildRight is a leading supplier of premium building materials, committed to quality, reliability, and customer satisfaction. We connect builders, contractors, and homeowners with the best materials to build a stronger tomorrow."
        features={features}
        bgImage="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=1600&auto=format&fit=crop"
      />

      <StatsBar stats={stats} />

      <section className="container-app pt-24 pb-20 grid lg:grid-cols-2 gap-10 items-center">
        <div className="rounded-xl2 overflow-hidden shadow-card h-72 lg:h-full">
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQx_3VP09sXvkJDmkI8wYna8EWsPdn-BXSeOgGievI9Qw&s=10"
            alt="Materials yard"
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="eyebrow mb-3">Our Values</p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-navy-900 mb-3">The Foundation of Our Work</h2>
          <p className="text-navy-500 leading-relaxed mb-8">
            Our values drive everything we do. We are committed to delivering top-quality materials, exceptional service, and long-term relationships.
          </p>
          <div className="grid grid-cols-2 gap-6">
            {values.map((v) => (
              <div key={v.title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent-50 text-accent-500 flex items-center justify-center shrink-0">
                  <v.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-navy-900 text-sm">{v.title}</p>
                  <p className="text-xs text-navy-500 mt-1 leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
