import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // jangan /api/auth karena ini root API
  withCredentials: true,
});

// Interceptor agar semua request bawa token dari sessionStorage
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('ecom_token'); // ✅ pakai sessionStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
