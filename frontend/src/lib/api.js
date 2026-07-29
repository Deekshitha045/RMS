import axios from 'axios';

export const getBaseUrl = () => {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:4000';
  }
  return import.meta.env.VITE_API_URL || 'http://localhost:4000';
};

const api = axios.create({
  baseURL: getBaseUrl()
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('school-receipt-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.endsWith('/login')) {
      sessionStorage.removeItem('school-receipt-token');
      sessionStorage.removeItem('school-receipt-user');
      const isParentRoute = window.location.pathname.startsWith('/parent');
      window.location.href = isParentRoute ? '/parent/login' : '/login';
    }
    return Promise.reject(error);
  }
);

export default api;