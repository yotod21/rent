import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { PublicLayout } from './components/PublicLayout';
import { Login } from './pages/Login';
import { CustomerLogin } from './pages/CustomerLogin';
import { CustomerRegister } from './pages/CustomerRegister';
import { Dashboard } from './pages/Dashboard';
import { Houses } from './pages/Houses';
import { Cars } from './pages/Cars';
import { Tenants } from './pages/Tenants';
import { Bookings } from './pages/Bookings';
import { Payments } from './pages/Payments';
import { PublicHome } from './pages/PublicHome';
import { PublicListings } from './pages/PublicListings';
import { PublicDetails } from './pages/PublicDetails';
import { CustomerDashboard } from './pages/CustomerDashboard';

// Admin Route Guard
const AdminRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="p-10 text-center">Loading...</div>;
  
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }
  
  return <>{children}</>;
};

// Customer Route Guard
const CustomerRoute = ({ children }: { children?: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="p-10 text-center">Loading...</div>;
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
            <Route path="/" element={<PublicHome />} />
            <Route path="/rentals/houses" element={<PublicListings type="house" />} />
            <Route path="/rentals/cars" element={<PublicListings type="car" />} />
            <Route path="/rentals/item/:type/:id" element={<PublicDetails />} />
            <Route path="/my-rentals" element={<CustomerRoute><CustomerDashboard /></CustomerRoute>} />
        </Route>

        {/* Customer Auth */}
        <Route 
          path="/login" 
          element={
            user ? (
              user.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/" />
            ) : (
              <CustomerLogin />
            )
          } 
        />
        <Route path="/register" element={!user ? <CustomerRegister /> : <Navigate to="/" />} />

        {/* Admin Login */}
        <Route 
          path="/admin/login" 
          element={
            !user || user.role !== 'admin' ? (
              <Login />
            ) : (
              <Navigate to="/admin/dashboard" replace />
            )
          } 
        />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={<AdminRoute><Layout /></AdminRoute>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="houses" element={<Houses />} />
          <Route path="cars" element={<Cars />} />
          <Route path="tenants" element={<Tenants />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="payments" element={<Payments />} />
        </Route>

        {/* Fallback Redirects */}
        <Route path="/dashboard" element={<Navigate to="/admin/login" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AuthProvider>
  );
};

export default App;