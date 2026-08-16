import api from './api';
import { buildQueryString } from '../utils';

export const shopService = {
  getShops: (params) => api.get(`/admin/shops?${buildQueryString(params)}`),
  getShopById: (id) => api.get(`/admin/shops/${id}`),
  createShop: (data) => api.post('/admin/shops', data),
  updateShop: (id, data) => api.patch(`/admin/shops/${id}`, data),
  deleteShop: (id) => api.delete(`/admin/shops/${id}`),
};
