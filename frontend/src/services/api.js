/**
 * API Service for KiduMall Baby Store
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  verify: () => api.get('/api/auth/verify'),
};

// Product APIs
export const productsAPI = {
  getAll: (params) => api.get('/api/products', { params }),
  getById: (id) => api.get(`/api/products/${id}`),
  getFull: (id) => api.get(`/api/products/${id}/full`),
  sync: () => api.post('/api/admin/products/sync'),
  generateContent: (id) => api.post(`/api/admin/products/${id}/generate-content`),
  update: (id, data) => api.put(`/api/admin/products/${id}`, data),
  delete: (id) => api.delete(`/api/admin/products/${id}`),
};

// Category & Brand APIs
export const categoriesAPI = {
  getAll: () => api.get('/api/categories'),
};

export const brandsAPI = {
  getAll: () => api.get('/api/brands'),
};

// Analytics APIs
export const analyticsAPI = {
  getDashboard: () => api.get('/api/analytics/dashboard'),
};

// Import Logs APIs
export const importLogsAPI = {
  getHistory: () => api.get('/api/admin/import-logs'),
  getLastSync: () => api.get('/api/admin/last-sync'),
};

// Newsletter APIs
export const newsletterAPI = {
  subscribe: (email) => api.post('/api/newsletter/subscribe', { email }),
  getSubscribers: () => api.get('/api/admin/newsletter/subscribers'),
};

// Wishlist APIs
export const wishlistAPI = {
  add: (sessionId, productId) => api.post('/api/wishlist/add', { sessionId, productId }),
  remove: (sessionId, productId) => api.delete(`/api/wishlist/remove/${sessionId}/${productId}`),
  get: (sessionId) => api.get(`/api/wishlist/${sessionId}`),
};

// Blog APIs
export const blogAPI = {
  getAll: (status) => api.get('/api/blog', { params: { status } }),
  getBySlug: (slug) => api.get(`/api/blog/${slug}`),
  create: (data) => api.post('/api/admin/blog', data),
};

// Settings APIs
export const settingsAPI = {
  getAll: () => api.get('/api/settings'),
  update: (key, value) => api.put(`/api/admin/settings/${key}`, { value }),
};

export default api;
