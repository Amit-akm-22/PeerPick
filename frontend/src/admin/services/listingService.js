import api from './api';
import { buildQueryString } from '../utils';

export const listingService = {
  getListings: (params) => api.get(`/admin/listings?${buildQueryString(params)}`),
  getListingById: (id) => api.get(`/admin/listings/${id}`),
  removeListing: (id, reason) => api.patch(`/admin/listings/${id}/remove`, { reason }),
  restoreListing: (id) => api.patch(`/admin/listings/${id}/restore`),
};
