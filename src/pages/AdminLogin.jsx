import { useState } from 'react';
import { motion } from 'framer-motion';
import { login } from '../utils/api';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(formData.email, formData.password);
      if (response.success) {
        localStorage.setItem('adminToken', response.token);
        localStorage.setItem('adminRole', response.role);
        window.location.href = '/admin/dashboard';
      }
    } catch (err) {
      const errorMessage = err?.error || err?.message || err?.response?.data?.error || 'Invalid credentials. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-charcoal via-charcoal to-charcoal/95 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 w-full max-w-md"
      >
        <h1 className="text-3xl font-bold text-charcoal mb-2 text-center">
          Admin <span className="text-gradient">Login</span>
        </h1>
        <p className="text-charcoal/70 text-center mb-4">
          Access the admin dashboard
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
          <p className="text-xs text-blue-800 text-center">
            <strong>Demo Mode:</strong> Use <code className="bg-blue-100 px-1 rounded">demo@nexusireland.com</code> / <code className="bg-blue-100 px-1 rounded">demo123</code> to explore the dashboard (read-only)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-champagne focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-charcoal mb-2">
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-champagne focus:border-transparent"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-champagne text-white py-3 rounded-lg font-semibold hover:bg-champagne/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </motion.button>
        </form>

        <div className="mt-6 text-center space-y-3">
          <p className="text-xs text-charcoal/60">
            Restricted Access. Need a Full Admin Demo?{' '}
            <a
              href="mailto:[YOUR_EMAIL_PLACEHOLDER]"
              className="text-champagne hover:text-champagne/80 font-medium transition-colors"
            >
              Contact the Developer
            </a>
          </p>
          <a href="/" className="text-champagne hover:underline text-sm block">
            ← Back to Home
          </a>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
