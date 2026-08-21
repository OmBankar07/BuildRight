import { LayoutDashboard, Package, TrendingUp, Truck, Users2, BarChart3, MessageCircle, User, Settings, Bell, Sparkles } from 'lucide-react';

export const supplierNav = [
  { path: '', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/inventory', label: 'Inventory', icon: TrendingUp },
  { path: '/orders', label: 'Orders', icon: Truck },
  { path: '/customers', label: 'Customers', icon: Users2 },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/ai-assistant', label: 'AI Assistant', icon: Sparkles },
  { path: '/messages', label: 'Messages', icon: MessageCircle },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/settings', label: 'Settings', icon: Settings },
];
