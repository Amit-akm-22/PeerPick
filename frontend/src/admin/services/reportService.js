import api from './api';
import { buildQueryString } from '../utils';

export const reportService = {
  getReports: (params) => api.get(`/admin/reports?${buildQueryString(params)}`),
  getReportById: (id) => api.get(`/admin/reports/${id}`),
  updateReport: (id, data) => api.patch(`/admin/reports/${id}`, data),
};
