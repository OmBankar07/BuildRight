import { Link } from 'react-router-dom';
import { Hammer, Phone, Mail, MapPin, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-200">
      <div className="container-app py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-lg bg-accent-500 flex items-center justify-center">
              <Hammer className="w-5 h-5 text-navy-950" />
            </div>
            <p className="font-display font-bold text-lg text-white">
              Build<span className="text-accent-500">Right</span>
            </p>
          </div>
          <p className="text-sm text-navy-400 leading-relaxed mb-4">
            Your trusted source for premium construction materials — building relationships and building trust since day one.
          </p>
          <div className="flex gap-3">
            {[Facebook, Instagram, Linkedin, Twitter].map((Icon, i) => (
              <a key={i} href="#" className="w-9 h-9 rounded-full bg-navy-900 flex items-center justify-center hover:bg-accent-500 hover:text-navy-950 transition-colors">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {['Home', 'Products', 'Suppliers', 'Services', 'About Us', 'Contact Us'].map((l) => (
              <li key={l}>
                <Link to={l === 'Home' ? '/' : `/${l.toLowerCase().replace(' us', '').replace(' ', '-')}`} className="hover:text-accent-500 transition-colors">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Categories</h4>
          <ul className="space-y-2 text-sm">
            {['Cement', 'Steel', 'Bricks', 'Sand & Aggregates', 'Tiles', 'Paints'].map((c) => (
              <li key={c}><span className="hover:text-accent-500 transition-colors cursor-pointer">{c}</span></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">Contact Us</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 text-accent-500 shrink-0" /> 23, Construction Hub, Industrial Area, Pune – 411026</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-accent-500 shrink-0" /> +91 98765 43210</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-accent-500 shrink-0" /> info@buildright.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-900 py-5 text-center text-xs text-navy-500">
        © {new Date().getFullYear()} BuildRight Building Materials Pvt. Ltd. All rights reserved.
      </div>
    </footer>
  );
}
