import {
  LayoutDashboard, Package, Grid3x3, ShoppingCart, Heart, ClipboardList,
  Calculator, MessageCircle, Bell, User, Settings,
} from 'lucide-react';

export const customerNav = [
  { path: '', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/categories', label: 'Categories', icon: Grid3x3 },
  { path: '/cart', label: 'Cart', icon: ShoppingCart },
  { path: '/wishlist', label: 'Wishlist', icon: Heart },
  { path: '/orders', label: 'Orders', icon: ClipboardList },
  { path: '/estimator', label: 'AI Estimator', icon: Calculator },
  { path: '/messages', label: 'Messages', icon: MessageCircle },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/settings', label: 'Settings', icon: Settings },
];
