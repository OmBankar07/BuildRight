import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardShell from '../shared/DashboardShell';
import { customerNav } from './customerNav';

import CustomerDashboard from './CustomerDashboard';
import CustomerProducts from './CustomerProducts';
import CustomerCategories from './CustomerCategories';
import CustomerCart from './CustomerCart';
import CustomerCheckout from './CustomerCheckout';
import CustomerWishlist from './CustomerWishlist';
import CustomerOrders from './CustomerOrders';
import CustomerEstimatorDash from './CustomerEstimatorDash';
import CustomerMessages from './CustomerMessages';
import CustomerNotifications from './CustomerNotifications';
import CustomerProfile from './CustomerProfile';
import CustomerSettings from './CustomerSettings';

export default function CustomerDashboardRouter() {
  return (
    <DashboardShell navItems={customerNav} roleLabel="Customer" basePath="/customer">
      <Routes>
        <Route path="" element={<CustomerDashboard />} />
        <Route path="products" element={<CustomerProducts />} />
        <Route path="categories" element={<CustomerCategories />} />
        <Route path="cart" element={<CustomerCart />} />
        <Route path="checkout" element={<CustomerCheckout />} />
        <Route path="wishlist" element={<CustomerWishlist />} />
        <Route path="orders" element={<CustomerOrders />} />
        <Route path="estimator" element={<CustomerEstimatorDash />} />
        <Route path="messages" element={<CustomerMessages />} />
        <Route path="notifications" element={<CustomerNotifications />} />
        <Route path="profile" element={<CustomerProfile />} />
        <Route path="settings" element={<CustomerSettings />} />
        <Route path="*" element={<Navigate to="" replace />} />
      </Routes>
    </DashboardShell>
  );
}
