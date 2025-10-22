import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import BerandaPageGuest from './pages/BerandaPageGuest';
import BerandaPage from './user/BerandaPage';
import DashboardAdmin from './admin/DashboardAdmin';
import CheckoutPage from './user/CheckoutPage';
import OrderDetailPage from './user/OrderDetailPage';
import OrderManagementPage from './admin/OrderManagementPage';
import OrderHistoryPage from './pages/OrderHistoryPage';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  // ⏳ Jangan render atau redirect sebelum AuthContext selesai load
  if (loading) {
    return <div style={{ textAlign: 'center', paddingTop: '100px' }}>Memuat...</div>;
  }

  // ❌ Kalau belum login → lempar ke login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 🔒 Kalau butuh role tertentu dan user tidak cocok → lempar ke home
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route
        path="/"
        element={
          !user ? (
            <BerandaPageGuest />
          ) : user.role === "admin" ? (
            <Navigate to="/admin/dashboard" />
          ) : (
            <BerandaPage />
          )
        }
      />
      <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
      <Route path="/order/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
      <Route path="/admin/dashboard" element={<ProtectedRoute requiredRole="admin"><DashboardAdmin /></ProtectedRoute>} />
      <Route path="/admin/orders" element={<ProtectedRoute requiredRole="admin"><OrderManagementPage /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;