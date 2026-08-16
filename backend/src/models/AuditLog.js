const mongoose = require('mongoose');

/**
 * AuditLog — lightweight record of every destructive/significant
 * admin action. Useful for accountability and debugging.
 */
const AUDIT_ACTIONS = [
  'ADMIN_LOGIN',
  'ADMIN_LOGOUT',
  'ADMIN_DEACTIVATED_USER',
  'ADMIN_REACTIVATED_USER',
  'ADMIN_REMOVED_LISTING',
  'ADMIN_RESTORED_LISTING',
  'ADMIN_CREATED_SHOP',
  'ADMIN_UPDATED_SHOP',
  'ADMIN_DELETED_SHOP',
  'ADMIN_CREATED_CATEGORY',
  'ADMIN_UPDATED_CATEGORY',
  'ADMIN_DELETED_CATEGORY',
  'ADMIN_REVIEWED_REPORT',
  'ADMIN_RESOLVED_REPORT',
  'ADMIN_DISMISSED_REPORT',
  'ADMIN_CHANGED_PASSWORD',
];

const auditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    action: {
      type: String,
      enum: AUDIT_ACTIONS,
      required: true,
    },
    entityType: {
      type: String,
      enum: ['User', 'Listing', 'Shop', 'Category', 'Report', 'Admin', null],
      default: null,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    // Extra contextual data (reason, old value, new value, etc.)
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({ adminId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
module.exports.AUDIT_ACTIONS = AUDIT_ACTIONS;
