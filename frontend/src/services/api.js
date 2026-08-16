import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://peerpick.onrender.com/api/v1',
  withCredentials: true, // send HttpOnly cookie on every request
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// iOS Safari ITP blocks cross-origin SameSite=None cookies.
// Workaround: store the JWT in localStorage and send it as Authorization: Bearer.
// Non-iOS browsers will use the HttpOnly cookie; the backend accepts either.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_user');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Silently reject errors — components handle them
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export const verifyCollegeGoogle = (credential) => api.post('/auth/verify-college-google', { credential });

export default api;
