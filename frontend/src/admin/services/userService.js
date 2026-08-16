import api from './api';
import { buildQueryString } from '../utils';

export const userService = {
  getUsers: (params) => api.get(`/admin/users?${buildQueryString(params)}`),
  getUserById: (id) => api.get(`/admin/users/${id}`),
  deactivateUser: (id, reason) => api.patch(`/admin/users/${id}/deactivate`, { reason }),
  reactivateUser: (id) => api.patch(`/admin/users/${id}/reactivate`),
};
