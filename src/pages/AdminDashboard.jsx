import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, Edit, Plus, LogOut, AlertTriangle, CheckCircle, X, XCircle, Info,
  Home, Star, MapPin, Search, Filter, Eye, Sun, SunMedium, Moon, MessageSquare, UploadCloud, ChevronLeft, ChevronRight
} from 'lucide-react';
import { getProperties, createProperty, updateProperty, deleteProperty, getInquiries, deleteInquiry } from '../utils/api';

const AdminDashboard = () => {
  // Cloudinary plan currently caps uploads at 10MB per image.
  const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [demoMessage, setDemoMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [inquiries, setInquiries] = useState([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [detailProperty, setDetailProperty] = useState(null);
  const [detailImageIndex, setDetailImageIndex] = useState(0);
  const [deletedImages, setDeletedImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'Apartment',
    price: '',
    location: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    images: [],
    existingImages: [],
    featured: false,
    description: '',
  });
  const navigate = useNavigate();
  const isDemoMode = localStorage.getItem('isDemoMode') === 'true';

  useEffect(() => {
    if (!formData.images?.length) {
      setNewImagePreviews([]);
      return;
    }

    const previewUrls = formData.images.map((file) => URL.createObjectURL(file));
    setNewImagePreviews(previewUrls);

    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [formData.images]);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const role = localStorage.getItem('adminRole');
    // Quick guard so direct dashboard hits without session go back to login.
    if (!token || (role !== 'admin' && role !== 'demo')) {
      navigate('/login');
      return;
    }
    fetchProperties();
    fetchInquiries();
  }, [navigate]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await getProperties();
      if (response.success) {
        setProperties(response.properties);
      }
    } catch (error) {
      // Keep screen usable even if fetch fails temporarily.
    } finally {
      setLoading(false);
    }
  };

  const fetchInquiries = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setInquiriesLoading(false);
      return;
    }

    setInquiriesLoading(true);
    try {
      const response = await getInquiries(token);
      if (response.success) {
        setInquiries(response.inquiries || []);
      }
    } catch (error) {
      setInquiries([]);
    } finally {
      setInquiriesLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isDemoMode) {
      // Demo account should never mutate property data.
      setDemoMessage('Actions are disabled in Demo Mode');
      setTimeout(() => setDemoMessage(''), 3000);
      return;
    }

    const token = localStorage.getItem('adminToken');
    if (!token) {
      setErrorMessage('Authentication required. Please login again.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      return;
    }

    const bedrooms = Number(formData.bedrooms);
    const bathrooms = Number(formData.bathrooms);
    const area = Number(formData.area);
    const price = Number(formData.price);
    const descriptionLength = (formData.description || '').trim().length;

    if (!Number.isFinite(price) || price < 0 || price > 999999999) {
      setErrorMessage('Price must be between EUR 0 and EUR 999,999,999.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    if (!Number.isFinite(bedrooms) || bedrooms < 0 || bedrooms > 50) {
      setErrorMessage('Bedrooms must be between 0 and 50.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    if (!Number.isFinite(bathrooms) || bathrooms < 0 || bathrooms > 50) {
      setErrorMessage('Bathrooms must be between 0 and 50. Negative values are not allowed.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    if (!Number.isFinite(area) || area < 0 || area > 999999) {
      setErrorMessage('Area must be between 0 and 999,999 sqm.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    if (descriptionLength < 10) {
      setErrorMessage('Description must be at least 10 characters long.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    const propertyData = new FormData();
    propertyData.append('title', formData.title);
    propertyData.append('type', formData.type);
    propertyData.append('price', parseInt(formData.price));
    propertyData.append('location', formData.location);
    propertyData.append('bedrooms', parseInt(formData.bedrooms));
    propertyData.append('bathrooms', parseInt(formData.bathrooms));
    propertyData.append('area', parseInt(formData.area));
    propertyData.append('featured', formData.featured);
    propertyData.append('description', formData.description);
    propertyData.delete('existingImages');
    propertyData.delete('deletedImages');
    propertyData.append('existingImages', JSON.stringify(formData.existingImages || []));
    propertyData.append('deletedImages', JSON.stringify(deletedImages || []));
    if (formData.images?.length) {
      formData.images.forEach((file) => propertyData.append('images', file));
    }
    console.log('Submitting property form payload:', {
      mode: editingProperty ? 'update' : 'create',
      existingImages: formData.existingImages,
      deletedImages,
      newImagesCount: formData.images?.length || 0,
    });
    console.log('FormData entries:', Array.from(propertyData.entries()));

    try {
      const onUploadProgress = (progressEvent) => {
        const total = progressEvent.total || 0;
        if (!total) return;
        const percent = Math.min(100, Math.round((progressEvent.loaded * 100) / total));
        setUploadProgress(percent);
      };

      if (editingProperty) {
        // Update path keeps existing + deleted + new image intent together.
        await updateProperty(editingProperty._id, propertyData, token, onUploadProgress);
        setSuccessMessage('Property updated successfully!');
      } else {
        await createProperty(propertyData, token, onUploadProgress);
        setSuccessMessage('Property added successfully!');
      }
      setUploadProgress(100);
      setShowForm(false);
      setEditingProperty(null);
      setDeletedImages([]);
      setFormData({
        title: '',
        type: 'Apartment',
        price: '',
        location: '',
        bedrooms: '',
        bathrooms: '',
        area: '',
        images: [],
        existingImages: [],
        featured: false,
        description: '',
      });
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchProperties();
    } catch (error) {
      let errorMsg = 'Failed to save property. Please try again.';
      if (error?.error) {
        errorMsg = error.error;
      } else if (error?.message) {
        errorMsg = error.message;
      } else if (error?.errors && Array.isArray(error.errors)) {
        errorMsg = error.errors.map(e => e.message).join(', ');
      } else if (error?.response?.data) {
        const data = error.response.data;
        if (data.errors && Array.isArray(data.errors)) {
          errorMsg = data.errors.map(e => e.message).join(', ');
        } else if (data.message) {
          errorMsg = data.message;
        }
      }
      setErrorMessage(errorMsg);
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setUploadProgress(0), 400);
    }
  };

  const handleEdit = (property) => {
    if (isDemoMode) {
      setDemoMessage('Actions are disabled in Demo Mode');
      setTimeout(() => setDemoMessage(''), 3000);
      return;
    }
    
    setEditingProperty(property);
    setDeletedImages([]);
    setFormData({
      title: property.title,
      type: property.type,
      price: property.price,
      location: property.location,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      area: property.area,
      images: [],
      existingImages: property.images?.length ? property.images : property.image ? [property.image] : [],
      featured: property.featured,
      description: property.description,
    });
    setShowForm(true);
  };

  const handleViewDetails = (property) => {
    setDetailProperty(property);
    setDetailImageIndex(0);
  };

  const handleRemoveExistingImage = (imageUrl) => {
    setFormData((prev) => ({
      ...prev,
      existingImages: (prev.existingImages || []).filter((img) => img !== imageUrl),
    }));
    setDeletedImages((prev) => (prev.includes(imageUrl) ? prev : [...prev, imageUrl]));
  };

  const handleFileSelection = (files) => {
    const nextFiles = Array.from(files || []);
    if (nextFiles.length === 0) return;

    const oversizedFile = nextFiles.find((file) => file.size > MAX_IMAGE_SIZE_BYTES);
    if (oversizedFile) {
      setErrorMessage(`"${oversizedFile.name}" is too large. The maximum allowed size is 10MB per image.`);
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      images: [...(prev.images || []), ...nextFiles],
    }));
  };

  const handleRemoveNewImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleDeleteClick = (property) => {
    if (isDemoMode) {
      setDemoMessage('Actions are disabled in Demo Mode');
      setTimeout(() => setDemoMessage(''), 3000);
      return;
    }
    setDeleteConfirm(property);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    const token = localStorage.getItem('adminToken');
    if (!token) {
      setDeleteConfirm(null);
      setErrorMessage('Authentication required. Please login again.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      return;
    }

    try {
      await deleteProperty(deleteConfirm._id, token);
      setDeleteConfirm(null);
      setSuccessMessage('Property deleted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchProperties();
    } catch (error) {
      let errorMsg = 'Failed to delete property. Please try again.';
      if (error?.error) {
        errorMsg = error.error;
      } else if (error?.message) {
        errorMsg = error.message;
      } else if (error?.response?.data) {
        const data = error.response.data;
        if (data.message) {
          errorMsg = data.message;
        } else if (data.errors && Array.isArray(data.errors)) {
          errorMsg = data.errors.map(e => e.message).join(', ');
        }
      }
      setDeleteConfirm(null);
      setErrorMessage(errorMsg);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const handleDeleteInquiry = async (inquiryId) => {
    if (isDemoMode) {
      // Demo users can review leads but shouldn't remove them.
      setDemoMessage('Actions are disabled in Demo Mode');
      setTimeout(() => setDemoMessage(''), 3000);
      return;
    }

    const shouldDelete = window.confirm('Are you sure you want to delete this inquiry?');
    if (!shouldDelete) return;

    const token = localStorage.getItem('adminToken');
    if (!token) {
      setErrorMessage('Authentication required. Please login again.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      return;
    }

    try {
      await deleteInquiry(inquiryId, token);
      setSuccessMessage('Inquiry deleted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchInquiries();
    } catch (error) {
      const errorMsg = error?.error || error?.message || 'Failed to delete inquiry. Please try again.';
      setErrorMessage(errorMsg);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleLogoutClick = () => {
    setLogoutConfirm(true);
  };

  const handleLogoutConfirm = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('isDemoMode');
    localStorage.removeItem('adminRole');
    navigate('/login');
  };

  const handleLogoutCancel = () => {
    setLogoutConfirm(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return 'N/A';
    return new Date(dateValue).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getTimeSlotBadge = (slot) => {
    if (slot === 'Morning') {
      return { icon: Sun, className: 'bg-amber-100 text-amber-700 border-amber-200' };
    }
    if (slot === 'Afternoon') {
      return { icon: SunMedium, className: 'bg-orange-100 text-orange-700 border-orange-200' };
    }
    return { icon: Moon, className: 'bg-indigo-100 text-indigo-700 border-indigo-200' };
  };

  const getPrimaryImage = (property) => {
    const fallbackImage =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23f5f5f5'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23777777' font-family='Arial' font-size='24'%3ENo Image%3C/text%3E%3C/svg%3E";
    if (property?.images?.length) return property.images[0];
    if (property?.image) return property.image;
    return fallbackImage;
  };

  const getPropertyImages = (property) => {
    if (property?.images?.length) return property.images;
    if (property?.image) return [property.image];
    return [getPrimaryImage(property)];
  };

  const filteredProperties = properties.filter(property => {
    const matchesSearch = property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         property.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || property.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: properties.length,
    featured: properties.filter(p => p.featured).length,
    semiDetached: properties.filter(p => p.type === 'Semi-Detached').length,
    townhouses: properties.filter(p => p.type === 'Townhouse').length,
    apartments: properties.filter(p => p.type === 'Apartment').length,
  };

  const inquiriesCount = inquiries.length;
  const activeNotification = errorMessage
    // One notification slot keeps feedback predictable.
    ? { type: 'error', message: errorMessage, icon: XCircle, bgClass: 'from-red-500 to-red-600' }
    : successMessage
      ? { type: 'success', message: successMessage, icon: CheckCircle, bgClass: 'from-green-500 to-green-600' }
      : demoMessage
        ? { type: 'demo', message: demoMessage, icon: AlertTriangle, bgClass: 'from-yellow-500 to-yellow-600' }
        : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-off-white to-gray-50">
      <div className="bg-gradient-to-r from-charcoal via-charcoal to-charcoal/95 text-off-white shadow-2xl border-b border-champagne/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-champagne/20 p-3 rounded-xl backdrop-blur-sm">
                <Home className="text-champagne" size={28} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-off-white/70 text-sm mt-1">Manage your property portfolio</p>
              </div>
              {isDemoMode && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 backdrop-blur-sm"
                >
                  <Info size={14} />
                  <span>DEMO MODE</span>
                </motion.div>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (isDemoMode) {
                    setDemoMessage('Actions are disabled in Demo Mode');
                    setTimeout(() => setDemoMessage(''), 3000);
                    return;
                  }
                  setShowForm(!showForm);
                  setEditingProperty(null);
                  setDeletedImages([]);
                  setFormData({
                    title: '',
                    type: 'Apartment',
                    price: '',
                    location: '',
                    bedrooms: '',
                    bathrooms: '',
                    area: '',
                    images: [],
                    existingImages: [],
                    featured: false,
                    description: '',
                  });
                }}
                className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg ${
                  isDemoMode 
                    ? 'bg-gray-600/50 text-gray-300 cursor-not-allowed opacity-60' 
                    : 'bg-gradient-to-r from-champagne to-champagne/90 text-white hover:from-champagne/90 hover:to-champagne/80'
                }`}
              >
                <Plus size={20} />
                <span>Add Property</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogoutClick}
                className="bg-red-600/90 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onClick={() => {
              const inquiriesSection = document.getElementById('inquiries-section');
              if (inquiriesSection) {
                inquiriesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Inquiries</p>
                <p className="text-3xl font-bold text-charcoal">{inquiriesCount}</p>
              </div>
              <div className="bg-orange-100 p-4 rounded-xl">
                <MessageSquare className="text-orange-600" size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Total Properties</p>
                <p className="text-3xl font-bold text-charcoal">{stats.total}</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-xl">
                <Home className="text-blue-600" size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-champagne hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Featured</p>
                <p className="text-3xl font-bold text-charcoal">{stats.featured}</p>
              </div>
              <div className="bg-champagne/10 p-4 rounded-xl">
                <Star className="text-champagne" size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Semi-Detached</p>
                <p className="text-3xl font-bold text-charcoal">{stats.semiDetached}</p>
              </div>
              <div className="bg-purple-100 p-4 rounded-xl">
                <Home className="text-purple-600" size={24} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-teal-500 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Townhouses</p>
                <p className="text-3xl font-bold text-charcoal">{stats.townhouses}</p>
              </div>
              <div className="bg-teal-100 p-4 rounded-xl">
                <Home className="text-teal-600" size={24} />
              </div>
            </div>
          </motion.div>

        </div>

        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-0 sm:p-4"
            onClick={() => {
              if (isSubmitting) return;
              setShowForm(false);
              setEditingProperty(null);
              setDeletedImages([]);
            }}
          >
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-screen h-screen overflow-y-auto p-4 rounded-none border-0 shadow-2xl sm:rounded-2xl sm:border sm:border-gray-100 sm:p-8 sm:w-full sm:max-w-4xl sm:max-h-[90vh]"
            >
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-white z-10 py-2">
              <h2 className="text-3xl font-bold text-charcoal">
                {editingProperty ? 'Edit Property' : 'Add New Property'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingProperty(null);
                  setDeletedImages([]);
                  setFormData({
                    title: '',
                    type: 'Apartment',
                    price: '',
                    location: '',
                    bedrooms: '',
                    bathrooms: '',
                    area: '',
                    images: [],
                    existingImages: [],
                    featured: false,
                    description: '',
                  });
                }}
                className="text-gray-400 hover:text-charcoal transition-colors w-11 h-11 inline-flex items-center justify-center"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-charcoal mb-2">Property Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  placeholder="Enter property title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Property Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all bg-white"
                >
                  <option value="Semi-Detached">Semi-Detached</option>
                  <option value="Townhouse">Townhouse</option>
                  <option value="Apartment">Apartment</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Price (EUR)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  placeholder="Enter price"
                  min={0}
                  max={999999999}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  placeholder="Enter location"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Bedrooms</label>
                <input
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  placeholder="Number of bedrooms"
                  min={0}
                  max={50}
                  required
                />
                <p className="mt-1 text-xs text-gray-500">Allowed range: 0 to 50</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Bathrooms</label>
                <input
                  type="number"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  placeholder="Number of bathrooms"
                  min={0}
                  max={50}
                  required
                />
                <p className="mt-1 text-xs text-gray-500">Allowed range: 0 to 50 (no negative values)</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Area (sq m)</label>
                <input
                  type="number"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  placeholder="Property area"
                  min={0}
                  max={999999}
                  required
                />
                <p className="mt-1 text-xs text-gray-500">Allowed range: 0 to 999,999</p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-charcoal mb-2">Property Images</label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(false);
                    handleFileSelection(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    isDraggingFiles
                      ? 'border-champagne bg-champagne/10'
                      : 'border-gray-300 hover:border-champagne/60 hover:bg-gray-50'
                  }`}
                >
                  <UploadCloud className="mx-auto text-champagne mb-3" size={28} />
                  <p className="text-sm font-semibold text-charcoal">Drag & Drop or Click to Upload</p>
                  <p className="text-xs text-gray-500 mt-1">Multiple images supported (max 10MB per image)</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileSelection(e.target.files)}
                    className="hidden"
                  />
                </div>

                {newImagePreviews.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-gray-500 mb-2">New Uploads Preview</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {newImagePreviews.map((previewUrl, index) => (
                        <div key={`${previewUrl}-${index}`} className="relative group rounded-xl overflow-hidden border border-gray-200 bg-white">
                          <img src={previewUrl} alt={`new-upload-${index}`} className="h-24 w-full object-cover" />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveNewImage(index);
                            }}
                            className="absolute top-1 right-1 bg-black/70 text-white rounded-full w-11 h-11 inline-flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {formData.existingImages?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-gray-500 mb-2">Existing Images</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {formData.existingImages.map((imageUrl) => (
                        <div key={imageUrl} className="relative group rounded-xl overflow-hidden border border-gray-200 bg-white">
                          <img src={imageUrl} alt="existing-property" className="h-24 w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveExistingImage(imageUrl)}
                            className="absolute top-1 right-1 bg-black/70 text-white rounded-full w-11 h-11 inline-flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-xl hover:border-champagne/50 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-5 h-5 text-champagne focus:ring-champagne rounded"
                  />
                  <Star className={`${formData.featured ? 'text-champagne fill-champagne' : 'text-gray-400'}`} size={20} />
                  <span className="font-semibold text-charcoal">Mark as Featured Property</span>
                </label>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-charcoal mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={5}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all resize-none"
                  placeholder="Enter detailed property description..."
                  minLength={10}
                  maxLength={5000}
                  required
                />
                <p className="mt-1 text-xs text-gray-500">Minimum 10 characters required</p>
              </div>

              <div className="md:col-span-2 flex gap-4 pt-4">
                {isSubmitting && (
                  <div className="md:col-span-2 w-full">
                    <div className="mb-2 flex items-center justify-between text-sm text-gray-600">
                      <span>{editingProperty ? 'Updating...' : 'Adding...'}</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-champagne to-yellow-500 transition-all duration-300 ease-out"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting}
                  className="flex-1 bg-gradient-to-r from-champagne to-champagne/90 text-white px-8 py-4 min-h-11 rounded-xl font-semibold hover:from-champagne/90 hover:to-champagne/80 transition-all shadow-lg"
                >
                  {isSubmitting
                    ? (editingProperty ? `Updating... ${uploadProgress}%` : `Adding... ${uploadProgress}%`)
                    : editingProperty
                      ? 'Update Property'
                      : 'Add Property'}
                </motion.button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingProperty(null);
                    setDeletedImages([]);
                    setFormData({
                      title: '',
                      type: 'Apartment',
                      price: '',
                      location: '',
                      bedrooms: '',
                      bathrooms: '',
                      area: '',
                      images: [],
                      existingImages: [],
                      featured: false,
                      description: '',
                    });
                  }}
                  className="px-8 py-4 min-h-11 border-2 border-gray-300 text-charcoal rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-charcoal mb-1">Properties</h2>
                <p className="text-gray-500 text-sm">{filteredProperties.length} of {properties.length} properties</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search properties..."
                    className="w-full sm:w-64 pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full sm:w-40 pl-10 pr-8 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-champagne focus:ring-2 focus:ring-champagne/20 transition-all bg-white appearance-none"
                  >
                    <option value="all">All Types</option>
                    <option value="Semi-Detached">Semi-Detached</option>
                    <option value="Townhouse">Townhouse</option>
                    <option value="Apartment">Apartment</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-champagne border-t-transparent mb-4"></div>
              <p className="text-gray-500 font-medium">Loading properties...</p>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="text-gray-400" size={40} />
              </div>
              <p className="text-gray-500 font-medium text-lg mb-2">No properties found</p>
              <p className="text-gray-400 text-sm">
                {searchQuery || filterType !== 'all' 
                  ? 'Try adjusting your search or filters' 
                  : 'Add your first property to get started'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Property</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Specs</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProperties.map((property) => (
                    <tr key={property._id} className="border-b border-gray-100 hover:bg-gray-50/60">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getPrimaryImage(property)}
                            alt={property.title}
                            className="w-16 h-16 rounded-xl object-cover border border-gray-200"
                          />
                          <div>
                            <p className="font-semibold text-charcoal line-clamp-1">{property.title}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-charcoal">{property.type}</td>
                      <td className="px-6 py-4 font-semibold text-champagne">{formatPrice(property.price)}</td>
                      <td className="px-6 py-4 text-sm text-charcoal">{property.location}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {property.bedrooms} bd / {property.bathrooms} ba / {property.area} sqm
                      </td>
                      <td className="px-6 py-4">
                        {property.featured ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-champagne/15 text-champagne text-xs font-semibold">
                            <Star size={12} />
                            Featured
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold">
                            Standard
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewDetails(property)}
                            className="px-3 py-2 min-h-11 rounded-lg text-sm bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors flex items-center gap-1"
                          >
                            <Eye size={14} />
                            Details
                          </button>
                          <button
                            onClick={() => handleEdit(property)}
                            className="px-3 py-2 min-h-11 rounded-lg text-sm bg-champagne/10 text-champagne hover:bg-champagne/20 transition-colors flex items-center gap-1"
                          >
                            <Edit size={14} />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteClick(property)}
                            className="px-3 py-2 min-h-11 rounded-lg text-sm bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div id="inquiries-section" className="mt-8 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="text-2xl font-bold text-charcoal mb-1">Viewing Inquiries</h2>
            <p className="text-gray-500 text-sm">{inquiries.length} total leads</p>
          </div>

          {inquiriesLoading ? (
            <div className="text-center py-16">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-champagne border-t-transparent mb-3"></div>
              <p className="text-gray-500">Loading inquiries...</p>
            </div>
          ) : inquiries.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No inquiries found yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Lead</th>
                    <th className="px-6 py-4">Property</th>
                    <th className="px-6 py-4">Viewing Date</th>
                    <th className="px-6 py-4">Time Slot</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Message</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inquiry) => {
                    const slot = inquiry.preferredTime;
                    const slotBadge = slot ? getTimeSlotBadge(slot) : null;
                    const SlotIcon = slotBadge?.icon;
                    const inquiryImage = inquiry.propertyId?.images?.[0] || inquiry.propertyId?.image;
                    const displayTitle = inquiry.propertyTitle || inquiry.propertyId?.title || 'Untitled Property';
                    const listingRemoved = !inquiry.propertyId;
                    return (
                      <tr key={inquiry._id} className="border-b border-gray-100 hover:bg-gray-50/60">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-charcoal">{inquiry.name}</p>
                          <p className="text-sm text-gray-500">{inquiry.email}</p>
                          <p className="text-sm text-gray-500">{inquiry.phone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {inquiryImage ? (
                              <img
                                src={inquiryImage}
                                alt={displayTitle}
                                className="w-14 h-14 rounded-lg object-cover border border-gray-200"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-lg border border-gray-200 bg-gray-100 flex items-center justify-center">
                                <Home className="text-gray-400" size={20} />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className={`font-medium line-clamp-2 ${listingRemoved ? 'text-gray-500' : 'text-charcoal'}`}>
                                {displayTitle}
                              </p>
                              {listingRemoved && (
                                <span className="inline-flex mt-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 text-[11px] font-semibold">
                                  Listing Removed
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-charcoal">{formatDate(inquiry.preferredDate)}</td>
                        <td className="px-6 py-4">
                          {slot && slotBadge ? (
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${slotBadge.className}`}>
                              <SlotIcon size={14} />
                              {slot}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-sm">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex px-3 py-1 rounded-full bg-champagne/15 text-champagne text-xs font-semibold capitalize">
                            {inquiry.inquiryType || 'viewing'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                          <p className="line-clamp-2">{inquiry.message}</p>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDeleteInquiry(inquiry._id)}
                            className="px-3 py-2 min-h-11 rounded-lg text-sm bg-red-50 text-red-600 hover:bg-red-100 transition-colors inline-flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {detailProperty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setDetailProperty(null);
              setDetailImageIndex(0);
            }}
          >
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-2xl font-bold text-charcoal">{detailProperty.title}</h3>
                <button
                  onClick={() => {
                    setDetailProperty(null);
                    setDetailImageIndex(0);
                  }}
                  className="text-gray-400 hover:text-charcoal transition-colors p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X size={22} />
                </button>
              </div>
              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {(() => {
                  const detailImages = getPropertyImages(detailProperty);
                  const currentImage = detailImages[detailImageIndex] || detailImages[0];
                  const hasMultipleImages = detailImages.length > 1;

                  return (
                    <div className="relative">
                      <img
                        src={currentImage}
                        alt={detailProperty.title}
                        className="w-full h-72 rounded-2xl object-cover border border-gray-200"
                      />
                      {hasMultipleImages && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setDetailImageIndex((prev) =>
                                prev === 0 ? detailImages.length - 1 : prev - 1
                              );
                            }}
                            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/55 text-white p-2 rounded-full hover:bg-black/75 transition-colors"
                            aria-label="Previous image"
                          >
                            <ChevronLeft size={18} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDetailImageIndex((prev) =>
                                prev === detailImages.length - 1 ? 0 : prev + 1
                              );
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/55 text-white p-2 rounded-full hover:bg-black/75 transition-colors"
                            aria-label="Next image"
                          >
                            <ChevronRight size={18} />
                          </button>
                          <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                            {detailImageIndex + 1} / {detailImages.length}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()}
                <div className="space-y-3">
                  <p className="text-3xl font-bold text-champagne">{formatPrice(detailProperty.price)}</p>
                  <p className="text-gray-700 flex items-center gap-2"><MapPin size={16} />{detailProperty.location}</p>
                  <p className="text-gray-700"><span className="font-semibold">Type:</span> {detailProperty.type}</p>
                  <p className="text-gray-700"><span className="font-semibold">Bedrooms:</span> {detailProperty.bedrooms}</p>
                  <p className="text-gray-700"><span className="font-semibold">Bathrooms:</span> {detailProperty.bathrooms}</p>
                  <p className="text-gray-700"><span className="font-semibold">Area:</span> {detailProperty.area} sqm</p>
                  <p className="text-gray-700"><span className="font-semibold">Featured:</span> {detailProperty.featured ? 'Yes' : 'No'}</p>
                </div>
                <div className="lg:col-span-2">
                  <h4 className="text-lg font-bold text-charcoal mb-2">Description</h4>
                  <p className="text-gray-600 leading-relaxed">{detailProperty.description}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleDeleteCancel}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-red-100 p-4 rounded-2xl">
                  <AlertTriangle className="text-red-600" size={28} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-charcoal">Delete Property</h3>
                  <p className="text-gray-500 text-sm mt-1">This action cannot be undone</p>
                </div>
                <button
                  onClick={handleDeleteCancel}
                  className="text-gray-400 hover:text-charcoal transition-colors p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-charcoal mb-4 text-lg">
                  Are you sure you want to delete <span className="font-bold text-red-600">"{deleteConfirm.title}"</span>?
                </p>
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={getPrimaryImage(deleteConfirm)}
                      alt={deleteConfirm.title}
                      className="w-20 h-20 object-cover rounded-xl shadow-md"
                    />
                    <div>
                      <p className="font-bold text-charcoal text-lg">{deleteConfirm.title}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                        <MapPin size={14} />
                        {deleteConfirm.location}
                      </p>
                      <p className="text-champagne font-bold mt-1">{formatPrice(deleteConfirm.price)}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDeleteCancel}
                  className="flex-1 bg-gray-100 text-charcoal px-6 py-3.5 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDeleteConfirm}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3.5 rounded-xl font-semibold hover:from-red-700 hover:to-red-800 transition-all shadow-lg"
                >
                  Delete Property
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeNotification && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className="fixed top-6 right-6 z-50"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              className={`bg-gradient-to-r ${activeNotification.bgClass} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[340px] max-w-[420px] backdrop-blur-sm`}
            >
              <div className="bg-white/20 p-2 rounded-lg">
                <activeNotification.icon size={22} />
              </div>
              <span className="font-semibold flex-1">{activeNotification.message}</span>
              <button
                onClick={() => {
                  setSuccessMessage('');
                  setErrorMessage('');
                  setDemoMessage('');
                }}
                className="hover:bg-white/20 rounded-lg p-1 transition-colors"
              >
                <X size={18} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {logoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleLogoutCancel}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-orange-100 p-4 rounded-2xl">
                  <LogOut className="text-orange-600" size={28} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-charcoal">Logout</h3>
                  <p className="text-gray-500 text-sm mt-1">Are you sure you want to logout?</p>
                </div>
                <button
                  onClick={handleLogoutCancel}
                  className="text-gray-400 hover:text-charcoal transition-colors p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="mb-6">
                <p className="text-charcoal text-lg">
                  You will be redirected to the login page.
                </p>
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogoutCancel}
                  className="flex-1 bg-gray-100 text-charcoal px-6 py-3.5 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogoutConfirm}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3.5 rounded-xl font-semibold hover:from-red-700 hover:to-red-800 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <LogOut size={18} />
                  Logout
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
