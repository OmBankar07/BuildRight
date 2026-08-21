import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, ArrowRight, Menu, X, Hammer, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import ThemeToggle from '../common/ThemeToggle';
const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/suppliers', label: 'Suppliers' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'supplier' ? '/supplier' : '/customer';

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/products/browse?search=${encodeURIComponent(q)}` : '/products/browse');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-navy-100">
      <div className="container-app flex items-center justify-between h-20">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 rounded-lg bg-navy-900 flex items-center justify-center">
            <Hammer className="w-5 h-5 text-accent-500" />
          </div>
          <div className="leading-tight">
            <p className="font-display font-bold text-lg text-navy-900">
              Build<span className="text-accent-500">Right</span>
            </p>
            <p className="text-[10px] tracking-[0.2em] text-navy-400 font-semibold -mt-1">
              BUILDING FUTURES
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors relative py-1 ${
                  isActive
                    ? 'text-accent-500 after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-accent-500'
                    : 'text-navy-700 hover:text-accent-500'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-5">
          {searchOpen ? (
            <form onSubmit={submitSearch} className="flex items-center bg-navy-50 rounded-full pl-3 pr-1 py-1">
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onBlur={() => !searchQuery && setSearchOpen(false)}
                placeholder="Search products..."
                className="bg-transparent text-sm w-40 focus:outline-none text-navy-800 placeholder:text-navy-400"
              />
              <button type="submit" aria-label="Search" className="text-navy-700 hover:text-accent-500 p-1.5 transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <button aria-label="Search" onClick={() => setSearchOpen(true)} className="text-navy-700 hover:text-accent-500 transition-colors">
              <Search className="w-5 h-5" />
            </button>
          )}
          <ThemeToggle />
          <Link to="/customer/cart" aria-label="Cart" className="relative text-navy-700 hover:text-accent-500 transition-colors">
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {count}
            </span>
          </Link>

          {!user ? (
            <>
              <Link to="/login" className="text-sm font-semibold text-navy-800 hover:text-accent-500">
                Sign In
              </Link>
              <Link to="/get-quote" className="btn-primary !py-2.5 !px-5 text-sm !shadow-none bg-accent-500 hover:bg-accent-600">
                GET A QUOTE <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 bg-navy-50 hover:bg-navy-100 rounded-full pl-2 pr-3 py-1.5 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-sm font-medium text-navy-800">{user.name?.split(' ')[0]}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-card-hover border border-navy-100 py-2 z-50">
                  <button
                    onClick={() => { setMenuOpen(false); navigate(dashboardPath); }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-navy-700 hover:bg-navy-50"
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); navigate(`${dashboardPath}/profile`); }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-navy-700 hover:bg-navy-50"
                  >
                    <User className="w-4 h-4" /> Profile
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); logout(); navigate('/'); }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="lg:hidden text-navy-900" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden bg-white border-t border-navy-100 px-4 pb-4">
          <nav className="flex flex-col gap-1 pt-2">
            <form
              onSubmit={(e) => { submitSearch(e); setOpen(false); }}
              className="flex items-center bg-navy-50 rounded-lg px-3 py-2.5 mb-2"
            >
              <Search className="w-4 h-4 text-navy-400 shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="bg-transparent text-sm flex-1 ml-2 focus:outline-none text-navy-800 placeholder:text-navy-400"
              />
            </form>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-2 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-accent-50 text-accent-600' : 'text-navy-700'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="flex gap-3 mt-3">
              {!user ? (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-outline-navy flex-1 justify-center !py-2.5">
                    Sign In
                  </Link>
                  <Link to="/get-quote" onClick={() => setOpen(false)} className="btn-primary flex-1 justify-center !py-2.5 !shadow-none">
                    Get a Quote
                  </Link>
                </>
              ) : (
                <button onClick={() => { setOpen(false); navigate(dashboardPath); }} className="btn-primary flex-1 justify-center !py-2.5 !shadow-none">
                  Go to Dashboard
                </button>
              )}
              <ThemeToggle className="shrink-0 border border-navy-200 rounded-lg w-11 flex items-center justify-center" />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
