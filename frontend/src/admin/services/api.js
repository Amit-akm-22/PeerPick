import axios from 'axios';

const api = axios.create({
  // Since VITE_API_BASE_URL is usually '/api/v1', we strip the '/v1' to get the base for '/api/admin'
  baseURL: import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace('/v1', '') : '/api',
  withCredentials: true, // send HttpOnly cookie on every request
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Response interceptor
// NOTE: Do NOT use window.location.href = '/admin/login' here.
//       That causes a full page reload which remounts the app, calls /auth/me
//       again, gets 401 again, redirects again → infinite reload loop.
//       Instead, just reject the promise. ProtectedRoute / AuthContext handle
//       the unauthenticated state with React Router <Navigate>, no reload needed.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default api;
