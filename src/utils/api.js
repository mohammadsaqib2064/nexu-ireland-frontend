import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api`
  : import.meta.env.PROD 
    ? '/api'
    : 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Global safety net: any unauthorized response kills local session.
    if (error?.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const submitInquiry = async (inquiryData) => {
  try {
    const response = await api.post('/inquiry', inquiryData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to submit inquiry' };
  }
};

export const getInquiries = async (token) => {
  try {
    const response = await api.get('/inquiry', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch inquiries' };
  }
};

export const deleteInquiry = async (id, token) => {
  try {
    const response = await api.delete(`/inquiry/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to delete inquiry' };
  }
};

export const getProperties = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.type) params.append('type', filters.type);
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      if (min) params.append('minPrice', min);
      if (max && max < 999999999) params.append('maxPrice', max);
    }
    const response = await api.get(`/properties?${params.toString()}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch properties' };
  }
};

export const getPropertyById = async (id) => {
  try {
    const response = await api.get(`/properties/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch property' };
  }
};

export const createProperty = async (propertyData, token, onUploadProgress) => {
  try {
    // Must stay multipart or files won't reach Multer/Cloudinary.
    const response = await api.post('/properties', propertyData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw error.response.data || { error: error.response.statusText || 'Failed to create property' };
    }
    throw { error: 'Network error. Please check your connection.' };
  }
};

export const updateProperty = async (id, propertyData, token, onUploadProgress) => {
  try {
    // Same upload path as create to keep edit flow predictable.
    const response = await api.put(`/properties/${id}`, propertyData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw error.response.data || { error: error.response.statusText || 'Failed to update property' };
    }
    throw { error: 'Network error. Please check your connection.' };
  }
};

export const deleteProperty = async (id, token) => {
  try {
    const response = await api.delete(`/properties/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw error.response.data || { error: error.response.statusText || 'Failed to delete property' };
    }
    throw { error: 'Network error. Please check your connection.' };
  }
};

export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password }, {
      validateStatus: (status) => status < 500
    });
    
    if (response.status === 401) {
      return Promise.reject({ 
        success: false, 
        error: 'Invalid credentials',
        message: 'Invalid credentials' 
      });
    }

    if (response.status === 400) {
      const errorMsg = response.data?.errors?.[0]?.message || response.data?.message || 'Validation failed';
      return Promise.reject({ 
        success: false, 
        error: errorMsg,
        message: errorMsg 
      });
    }
    
    if (response.data.isDemo) {
      localStorage.setItem('isDemoMode', 'true');
    } else {
      localStorage.setItem('isDemoMode', 'false');
    }
    
    return response.data;
  } catch (error) {
    const errorData = error.response?.data || { 
      success: false,
      error: 'Login failed. Please try again.',
      message: 'Login failed. Please try again.' 
    };
    return Promise.reject(errorData);
  }
};

export default api;
