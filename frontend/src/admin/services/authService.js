import api from './api';

export const authService = {
  login: (credentials) => api.post('/admin/auth/login', credentials),
  logout: () => api.post('/admin/auth/logout'),
  getMe: () => api.get('/admin/auth/me'),
  changePassword: (data) => api.patch('/admin/auth/password', data),
};
