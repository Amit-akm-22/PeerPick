const User = require('../models/User');
const Listing = require('../models/Listing');
const ConnectRequest = require('../models/ConnectRequest');
const Shop = require('../models/Shop');

/**
 * Dashboard statistics — all aggregations computed server-side.
 */

const getPlatformStats = async () => {
  const [
    totalUsers,
    verifiedUsers,
    unverifiedUsers,
    deactivatedUsers,
    totalListings,
    activeListings,
    soldListings,
    removedListings,
    totalRequests,
    pendingRequests,
    acceptedRequests,
    rejectedRequests,
    totalShops,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ verificationStatus: 'active_verified' }),
    User.countDocuments({ verificationStatus: 'active_unverified' }),
    User.countDocuments({ verificationStatus: 'deactivated' }),
    Listing.countDocuments({}),
    Listing.countDocuments({ status: 'active' }),
    Listing.countDocuments({ status: 'sold' }),
    Listing.countDocuments({ status: 'removed' }),
    ConnectRequest.countDocuments({}),
    ConnectRequest.countDocuments({ status: 'pending' }),
    ConnectRequest.countDocuments({ status: 'accepted' }),
    ConnectRequest.countDocuments({ status: 'rejected' }),
    Shop.countDocuments({ status: 'active' }),
  ]);

  return {
    users: { total: totalUsers, verified: verifiedUsers, unverified: unverifiedUsers, deactivated: deactivatedUsers },
    listings: { total: totalListings, active: activeListings, sold: soldListings, removed: removedListings },
    requests: { total: totalRequests, pending: pendingRequests, accepted: acceptedRequests, rejected: rejectedRequests },
    shops: { total: totalShops },
  };
};

const getUserGrowth = async (days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const result = await User.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { date: '$_id', count: 1, _id: 0 } },
  ]);

  return result;
};

const getListingStats = async (days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const result = await Listing.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, status: '$status' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.date': 1 } },
    { $project: { date: '$_id.date', status: '$_id.status', count: 1, _id: 0 } },
  ]);

  return result;
};

const getRequestStats = async (days = 30) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const result = await ConnectRequest.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    { $project: { status: '$_id', count: 1, _id: 0 } },
  ]);

  return result;
};

module.exports = { getPlatformStats, getUserGrowth, getListingStats, getRequestStats };
