import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import PropertyDetails from './pages/PropertyDetails';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ScrollToTop from './components/ScrollToTop';
import api from './utils/api';

const ProtectedAdminRoute = ({ children, isVerified, loading }) => {
  const token = localStorage.getItem('adminToken');
  const role = localStorage.getItem('adminRole');
  const isAuthorizedRole = role === 'admin' || role === 'demo';

  if (loading) {
    // Hold route decisions until boot auth check finishes.
    return (
      <div className="min-h-screen flex items-center justify-center bg-off-white">
        <div className="h-10 w-10 rounded-full border-4 border-champagne border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!token || !isAuthorizedRole || !isVerified) {
    // Any mismatch here means session is not trusted.
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('adminToken');
      const role = localStorage.getItem('adminRole');
      const hasAllowedRole = role === 'admin' || role === 'demo';

      if (!token || !hasAllowedRole) {
        // No usable session in storage - treat as logged out.
        setIsVerified(false);
        setLoading(false);
        return;
      }

      try {
        // Server is source of truth; localStorage alone is not enough.
        await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIsVerified(true);
      } catch (error) {
        // Session is stale/tampered/expired - clear and fail closed.
        localStorage.clear();
        setIsVerified(false);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-off-white">
        <div className="h-10 w-10 rounded-full border-4 border-champagne border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/login" element={<AdminLogin />} />
        <Route path="/admin" element={<Navigate to="/login" replace />} />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedAdminRoute isVerified={isVerified} loading={loading}>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />
        <Route path="/admin/dashboard" element={<Navigate to="/admin-dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
