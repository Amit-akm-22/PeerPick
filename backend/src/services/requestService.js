const ConnectRequest = require('../models/ConnectRequest');
const { getPagination, buildPaginationResponse } = require('../utils/pagination');

const getRequests = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.status) filter.status = query.status;

  const [requests, total] = await Promise.all([
    ConnectRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('buyer', 'name email profileImage')
      .populate('seller', 'name email profileImage')
      .populate({ path: 'listing', select: 'title price status images', populate: { path: 'category', select: 'name' } })
      .lean(),
    ConnectRequest.countDocuments(filter),
  ]);

  return buildPaginationResponse(requests, total, page, limit);
};

const getRequestById = async (id) => {
  const request = await ConnectRequest.findById(id)
    .populate('buyer', 'name email phone profileImage verificationStatus')
    .populate('seller', 'name email phone profileImage verificationStatus')
    .populate({ path: 'listing', populate: [{ path: 'category', select: 'name' }, { path: 'seller', select: 'name email' }] })
    .lean();

  return request;
};

module.exports = { getRequests, getRequestById };
