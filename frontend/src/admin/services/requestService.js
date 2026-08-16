import api from './api';
import { buildQueryString } from '../utils';

export const requestService = {
  getRequests: (params) => api.get(`/admin/requests?${buildQueryString(params)}`),
  getRequestById: (id) => api.get(`/admin/requests/${id}`),
};
