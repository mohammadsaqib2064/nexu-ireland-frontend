import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock } from 'lucide-react';
import { submitInquiry } from '../utils/api';

const initialState = {
  name: '',
  email: '',
  phone: '',
  preferredDate: '',
  preferredTime: 'Morning',
  message: '',
};

const ScheduleViewingModal = ({ isOpen, onClose, propertyId, propertyTitle, onSuccess }) => {
  const [formData, setFormData] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const minDate = useMemo(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        propertyId,
        preferredDate: formData.preferredDate || null,
        preferredTime: formData.preferredTime || null,
        inquiryType: 'viewing',
      };

      await submitInquiry(payload);
      setFormData(initialState);
      onClose();
      if (onSuccess) {
        onSuccess('Viewing request submitted successfully. Our property advisor will contact you shortly via your phone number or email.');
      }
    } catch (submitError) {
      const message =
        submitError?.errors?.[0]?.message ||
        submitError?.message ||
        submitError?.error ||
        'Failed to submit request. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="h-screen w-screen overflow-y-auto rounded-none bg-white shadow-2xl p-4 sm:h-auto sm:w-full sm:max-w-2xl sm:rounded-2xl sm:p-6 md:p-8"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-charcoal">Schedule a Viewing</h2>
                <p className="text-charcoal/60 mt-1">
                  {propertyTitle ? `Property: ${propertyTitle}` : 'Share your details to book a visit.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-charcoal/60 hover:text-charcoal hover:bg-gray-100 transition-colors"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Full Name"
                  className="w-full min-h-11 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne"
                  required
                />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="Email"
                  className="w-full min-h-11 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="Phone Number"
                  className="w-full min-h-11 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne"
                  required
                />
                <div className="relative">
                  <Calendar size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/50" />
                  <input
                    type="date"
                    value={formData.preferredDate}
                    min={minDate}
                    onChange={(e) => handleChange('preferredDate', e.target.value)}
                    className="w-full min-h-11 pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <Clock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/50" />
                <select
                  value={formData.preferredTime}
                  onChange={(e) => handleChange('preferredTime', e.target.value)}
                  className="w-full min-h-11 pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne"
                  required
                >
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>

              <textarea
                value={formData.message}
                onChange={(e) => handleChange('message', e.target.value)}
                placeholder="Message"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-champagne/40 focus:border-champagne"
                required
              />

              {error && <p className="text-red-600 text-sm">{error}</p>}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="sm:flex-1 min-h-11 px-5 py-3 border border-gray-300 rounded-lg font-medium text-charcoal hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="sm:flex-1 min-h-11 px-5 py-3 bg-champagne text-white rounded-lg font-semibold hover:bg-champagne/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScheduleViewingModal;
