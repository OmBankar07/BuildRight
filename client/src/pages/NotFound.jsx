import { Link } from 'react-router-dom';
import { Hammer, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-xl2 bg-navy-900 flex items-center justify-center mb-6">
        <Hammer className="w-8 h-8 text-accent-500" />
      </div>
      <h1 className="text-6xl font-display font-extrabold text-navy-900 mb-2">404</h1>
      <p className="text-navy-500 mb-8">This page hasn&apos;t been built yet.</p>
      <Link to="/" className="btn-primary">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
    </div>
  );
}
