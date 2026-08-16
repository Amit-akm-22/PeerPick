const dashboardService = require('../../services/dashboardService');

/**
 * GET /api/admin/dashboard/stats
 */
const getStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getPlatformStats();
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/dashboard/user-growth?days=30
 */
const getUserGrowth = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await dashboardService.getUserGrowth(days);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/dashboard/listing-stats?days=30
 */
const getListingStats = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await dashboardService.getListingStats(days);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/dashboard/request-stats?days=30
 */
const getRequestStats = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await dashboardService.getRequestStats(days);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getUserGrowth, getListingStats, getRequestStats };
