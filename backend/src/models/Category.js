const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    icon: {
      type: String,
      default: null, // Lucide icon name or image URL
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    // Tracks who created/updated
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual — actual listing count is computed on-demand in the service layer
// to avoid stale counts. This virtual is a placeholder for API shape consistency.
categorySchema.virtual('listingCount').get(function () {
  return this._listingCount || 0;
});

categorySchema.index({ status: 1 });
// Note: slug already has a unique index from schema definition — no need to add it again.

module.exports = mongoose.model('Category', categorySchema);
