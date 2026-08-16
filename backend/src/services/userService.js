const User = require('../models/User');
const Listing = require('../models/Listing');
const ConnectRequest = require('../models/ConnectRequest');
const AuditLog = require('../models/AuditLog');
const { getPagination, buildPaginationResponse } = require('../utils/pagination');

const getUsers = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  // Status filter
  if (query.status) {
    filter.verificationStatus = query.status;
  }

  // Text search across name, email, phone
  if (query.search) {
    const regex = new RegExp(query.search, 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-googleId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  // Attach listing count per user efficiently
  const userIds = users.map((u) => u._id);
  const listingCounts = await Listing.aggregate([
    { $match: { seller: { $in: userIds } } },
    { $group: { _id: '$seller', count: { $sum: 1 } } },
  ]);
  const countMap = listingCounts.reduce((acc, lc) => {
    acc[lc._id.toString()] = lc.count;
    return acc;
  }, {});

  const usersWithCounts = users.map((u) => ({
    ...u,
    listingCount: countMap[u._id.toString()] || 0,
  }));

  return buildPaginationResponse(usersWithCounts, total, page, limit);
};

const getUserById = async (id) => {
  const user = await User.findById(id).select('-googleId').lean();
  if (!user) return null;

  const [listings, requests] = await Promise.all([
    Listing.find({ seller: id }).sort({ createdAt: -1 }).limit(10).populate('category', 'name').lean(),
    ConnectRequest.find({ $or: [{ buyer: id }, { seller: id }] })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('listing', 'title price')
      .lean(),
  ]);

  return { ...user, recentListings: listings, recentRequests: requests };
};

const deactivateUser = async (userId, adminId, reason) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      verificationStatus: 'deactivated',
      isActive: false,
      deactivatedAt: new Date(),
      deactivatedBy: adminId,
    },
    { new: true }
  );
  if (!user) return null;

  await AuditLog.create({
    adminId,
    action: 'ADMIN_DEACTIVATED_USER',
    entityType: 'User',
    entityId: userId,
    metadata: { reason: reason || null, userName: user.name, userEmail: user.email },
  });

  return user;
};

const reactivateUser = async (userId, adminId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      verificationStatus: 'active_unverified',
      isActive: true,
      deactivatedAt: null,
      deactivatedBy: null,
    },
    { new: true }
  );
  if (!user) return null;

  await AuditLog.create({
    adminId,
    action: 'ADMIN_REACTIVATED_USER',
    entityType: 'User',
    entityId: userId,
    metadata: { userName: user.name, userEmail: user.email },
  });

  return user;
};

module.exports = { getUsers, getUserById, deactivateUser, reactivateUser };
