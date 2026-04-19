import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'https://arzonsavdo-uz.onrender.com/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Request interceptor — token qo'shish
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — 401 ni ushlash
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('admin');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
