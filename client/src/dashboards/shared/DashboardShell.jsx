import { NavLink, useNavigate } from 'react-router-dom';
import { Hammer, LogOut, Bell, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../../components/common/ThemeToggle';
import api from '../../services/api';

/**
 * DashboardShell renders the dark sidebar + top header + content outlet
 * shared across Customer, Supplier, and Admin dashboards. Only the `navItems`
 * (icon, label, path) and `roleLabel` differ per role.
 */
export default function DashboardShell({ navItems, roleLabel, basePath, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    let active = true;
    api.get('/notifications', { params: { limit: 1 } })
      .then(({ data }) => { if (active) setHasUnread((data.unreadCount || 0) > 0); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = (
    <>
      <div className="flex items-center gap-2 px-5 h-20 border-b border-white/10 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-accent-500 flex items-center justify-center">
          <Hammer className="w-5 h-5 text-navy-950" />
        </div>
        <div>
          <p className="font-display font-bold text-white leading-none">Build<span className="text-accent-500">Right</span></p>
          <p className="text-[10px] text-navy-400 tracking-widest mt-1">{roleLabel.toUpperCase()}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={`${basePath}${item.path}`}
            end={item.path === ''}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-accent-500 text-navy-950' : 'text-navy-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon className="w-4.5 h-4.5 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10">
          <LogOut className="w-4.5 h-4.5" /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-navy-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy-950 shrink-0">{SidebarContent}</aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-navy-950 flex flex-col">{SidebarContent}</aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b border-navy-100 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
          <button className="lg:hidden text-navy-700" onClick={() => setMobileOpen((v) => !v)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <div className="hidden lg:block">
            <p className="text-sm text-navy-400">Welcome back,</p>
            <p className="font-display font-semibold text-navy-900">{user?.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button onClick={() => navigate(`${basePath}/notifications`)} className="relative text-navy-500 hover:text-accent-500">
              <Bell className="w-5 h-5" />
              {hasUnread && <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent-500 rounded-full" />}
            </button>
            <div className="w-9 h-9 rounded-full bg-navy-900 text-white flex items-center justify-center text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
