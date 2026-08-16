import api from './api';

export const categoryService = {
  getCategories: (params = {}) => {
    const qs = params.status ? `?status=${params.status}` : '';
    return api.get(`/admin/categories${qs}`);
  },
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.patch(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
};
