import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardShell from '../shared/DashboardShell';
import { supplierNav } from './supplierNav';
import SupplierDashboard from './SupplierDashboard';
import SupplierProducts from './SupplierProducts';
import SupplierInventory from './SupplierInventory';
import SupplierOrders from './SupplierOrders';
import SupplierCustomers from './SupplierCustomers';
import SupplierAnalytics from './SupplierAnalytics';
import SupplierAIDashboard from './SupplierAIDashboard';
import SupplierMessages from './SupplierMessages';
import SupplierNotifications from './SupplierNotifications';
import SupplierProfile from './SupplierProfile';
import SupplierSettings from './SupplierSettings';

export default function SupplierDashboardRouter() {
  return (
    <DashboardShell navItems={supplierNav} roleLabel="Supplier" basePath="/supplier">
      <Routes>
        <Route path="" element={<SupplierDashboard />} />
        <Route path="products" element={<SupplierProducts />} />
        <Route path="inventory" element={<SupplierInventory />} />
        <Route path="orders" element={<SupplierOrders />} />
        <Route path="customers" element={<SupplierCustomers />} />
        <Route path="analytics" element={<SupplierAnalytics />} />
        <Route path="ai-assistant" element={<SupplierAIDashboard />} />
        <Route path="messages" element={<SupplierMessages />} />
        <Route path="notifications" element={<SupplierNotifications />} />
        <Route path="profile" element={<SupplierProfile />} />
        <Route path="settings" element={<SupplierSettings />} />
        <Route path="*" element={<Navigate to="" replace />} />
      </Routes>
    </DashboardShell>
  );
}
