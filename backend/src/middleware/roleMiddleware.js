/**
 * Role-based access control middleware.
 *
 * Usage: restrictTo('super_admin') or restrictTo('super_admin', 'admin')
 *
 * Must be used AFTER the protect middleware so req.admin is available.
 */
const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      });
    }

    if (!allowedRoles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
};

module.exports = { restrictTo };
