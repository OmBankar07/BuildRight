import {
  LayoutDashboard, Users, Shield, Package, ShoppingCart, TrendingUp, BarChart3,
  Settings, FolderTree, Star, MessageSquare, History, Bell, User,
} from 'lucide-react';

export const adminNav = [
  { path: '', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/users', label: 'Users', icon: Users },
  { path: '/suppliers', label: 'Suppliers', icon: Shield },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
  { path: '/categories', label: 'Categories', icon: FolderTree },
  { path: '/reviews', label: 'Reviews', icon: Star },
  { path: '/messages', label: 'Messages', icon: MessageSquare },
  { path: '/revenue', label: 'Revenue', icon: TrendingUp },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/activity', label: 'Activity Log', icon: History },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/settings', label: 'Settings', icon: Settings },
];
