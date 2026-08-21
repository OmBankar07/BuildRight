import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardShell from '../shared/DashboardShell';
import { adminNav } from './adminNav';
import AdminDashboard from './AdminDashboard';
import AdminUsers from './AdminUsers';
import AdminSuppliers from './AdminSuppliers';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminCategories from './AdminCategories';
import AdminReviews from './AdminReviews';
import AdminMessages from './AdminMessages';
import AdminRevenue from './AdminRevenue';
import AdminReports from './AdminReports';
import AdminActivityLog from './AdminActivityLog';
import AdminNotifications from './AdminNotifications';
import AdminProfile from './AdminProfile';
import AdminSettings from './AdminSettings';

export default function AdminDashboardRouter() {
  return (
    <DashboardShell navItems={adminNav} roleLabel="Admin" basePath="/admin">
      <Routes>
        <Route path="" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="suppliers" element={<AdminSuppliers />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="revenue" element={<AdminRevenue />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="activity" element={<AdminActivityLog />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="*" element={<Navigate to="" replace />} />
      </Routes>
    </DashboardShell>
  );
}
