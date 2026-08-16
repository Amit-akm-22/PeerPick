const { validationResult } = require('express-validator');
const Admin = require('../../models/Admin');
const AuditLog = require('../../models/AuditLog');
const { generateToken, setTokenCookie, clearTokenCookie } = require('../../utils/generateToken');
const logger = require('../../utils/logger');

/**
 * POST /api/admin/auth/login
 */
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    // Explicitly select passwordHash since it's excluded by default
    const admin = await Admin.findOne({ email }).select('+passwordHash');

    if (!admin || !admin.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    const token = generateToken(admin._id, admin.role);
    setTokenCookie(res, token);

    // Audit log
    await AuditLog.create({
      adminId: admin._id,
      action: 'ADMIN_LOGIN',
      entityType: null,
      entityId: null,
      ipAddress: req.ip,
    });

    logger.info(`Admin login: ${admin.email} (${admin.role})`);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        profileImage: admin.profileImage,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    clearTokenCookie(res);

    if (req.admin) {
      await AuditLog.create({
        adminId: req.admin._id,
        action: 'ADMIN_LOGOUT',
        ipAddress: req.ip,
      });
    }

    res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/auth/me
 */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.admin,
  });
};

/**
 * PATCH /api/admin/auth/password  (change own password)
 */
const changePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    const admin = await Admin.findById(req.admin._id).select('+passwordHash');
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    admin.passwordHash = newPassword; // pre-save hook will hash it
    await admin.save();

    await AuditLog.create({
      adminId: admin._id,
      action: 'ADMIN_CHANGED_PASSWORD',
      ipAddress: req.ip,
    });

    // Invalidate existing session
    clearTokenCookie(res);

    res.status(200).json({ success: true, message: 'Password changed. Please log in again.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { login, logout, getMe, changePassword };
