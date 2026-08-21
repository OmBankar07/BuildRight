import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductsBrowse from './pages/ProductsBrowse';
import Suppliers from './pages/Suppliers';
import SuppliersDirectory from './pages/SuppliersDirectory';
import SupplierProfilePublic from './pages/SupplierProfilePublic';
import Services from './pages/Services';
import About from './pages/About';
import Contact from './pages/Contact';
import AIEstimator from './pages/AIEstimator';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

import CustomerDashboardRouter from './dashboards/customer/CustomerDashboardRouter';
import SupplierDashboardRouter from './dashboards/supplier/SupplierDashboardRouter';
import AdminDashboardRouter from './dashboards/admin/AdminDashboardRouter';
import SplashIntro from './components/common/SplashIntro';

export default function App() {
  return (
    <>
      <SplashIntro />
      <Routes>
        {/* Public marketing site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/browse" element={<ProductsBrowse />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/suppliers/directory" element={<SuppliersDirectory />} />
          <Route path="/suppliers/directory/:id" element={<SupplierProfilePublic />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/estimator" element={<AIEstimator />} />
          <Route path="/get-quote" element={<Navigate to="/contact" replace />} />
        </Route>

        {/* Auth (no navbar/footer chrome) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Role dashboards — full nested routing via dashboard routers */}
        <Route
          path="/customer/*"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CustomerDashboardRouter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/supplier/*"
          element={
            <ProtectedRoute allowedRoles={['supplier']}>
              <SupplierDashboardRouter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardRouter />
            </ProtectedRoute>
          }
        />

        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
