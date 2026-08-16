import api from './api';

export const dashboardService = {
  getStats: () => api.get('/admin/dashboard/stats'),
  getUserGrowth: (days = 30) => api.get(`/admin/dashboard/user-growth?days=${days}`),
  getListingStats: (days = 30) => api.get(`/admin/dashboard/listing-stats?days=${days}`),
  getRequestStats: (days = 30) => api.get(`/admin/dashboard/request-stats?days=${days}`),
};
