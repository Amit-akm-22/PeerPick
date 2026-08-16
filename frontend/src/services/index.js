import api from './api';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  googleLogin: (credential) => api.post('/auth/google', { credential }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyCollegeGoogle: (credential) => api.post('/auth/verify-college-google', { credential }),
};

export const listingService = {
  getAll: (params) => api.get('/listings', { params }),
  getById: (id) => api.get(`/listings/${id}`),
  create: (data) => api.post('/users/listings', data),
  update: (id, data) => api.patch(`/users/listings/${id}`, data),
  markSold: (id) => api.patch(`/users/listings/${id}/sold`),
  delete: (id) => api.delete(`/users/listings/${id}`),
  getMyListings: () => api.get('/users/me/listings'),
  uploadImage: (formData) => api.post('/upload', formData),
};

export const shopService = {
  getAll: () => api.get('/shops'),
  getById: (id) => api.get(`/shops/${id}`),
};

export const categoryService = {
  getAll: () => api.get('/categories'),
};

export const userService = {
  getMe: () => api.get('/users/me'),
  update: (data) => api.patch('/users/me', data),
  deleteAccount: () => api.delete('/users/me'),
};

export const requestService = {
  send:         (listingId, message) => api.post('/requests', { listingId, message }),
  getReceived:  ()   => api.get('/requests/received'),
  getSent:      ()   => api.get('/requests/sent'),
  check:        (listingId) => api.get(`/requests/check/${listingId}`),
  accept:       (id) => api.patch(`/requests/${id}/accept`),
  reject:       (id) => api.patch(`/requests/${id}/reject`),
};

export const notificationService = {
  getAll: () => api.get('/notifications'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
};
