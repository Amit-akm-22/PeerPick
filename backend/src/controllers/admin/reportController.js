const Report = require('../../models/Report');
const AuditLog = require('../../models/AuditLog');
const { getPagination, buildPaginationResponse } = require('../../utils/pagination');

/**
 * GET /api/admin/reports
 */
const getReports = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.reason) filter.reason = req.query.reason;

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('reporter', 'name email profileImage')
        .populate('reportedUser', 'name email')
        .populate('listing', 'title status')
        .lean(),
      Report.countDocuments(filter),
    ]);

    res.status(200).json(buildPaginationResponse(reports, total, page, limit));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/reports/:id
 */
const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reporter', 'name email phone profileImage verificationStatus')
      .populate('reportedUser', 'name email verificationStatus')
      .populate('listing', 'title price status images')
      .populate('reviewedBy', 'name email')
      .lean();

    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/reports/:id
 * Body: { status: 'reviewed' | 'resolved' | 'dismissed', reviewNote?: string }
 */
const updateReport = async (req, res, next) => {
  try {
    const { status, reviewNote } = req.body;
    const allowedStatuses = ['reviewed', 'resolved', 'dismissed'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `status must be one of: ${allowedStatuses.join(', ')}`,
      });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, reviewNote: reviewNote || null, reviewedBy: req.admin._id, reviewedAt: new Date() },
      { new: true }
    );

    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });

    const actionMap = {
      reviewed: 'ADMIN_REVIEWED_REPORT',
      resolved: 'ADMIN_RESOLVED_REPORT',
      dismissed: 'ADMIN_DISMISSED_REPORT',
    };

    await AuditLog.create({
      adminId: req.admin._id,
      action: actionMap[status],
      entityType: 'Report',
      entityId: report._id,
      metadata: { reviewNote: reviewNote || null },
    });

    res.status(200).json({ success: true, message: `Report ${status}.`, data: report });
  } catch (error) {
    next(error);
  }
};

module.exports = { getReports, getReportById, updateReport };
