const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User model — shared with the main Campus Market user backend.
 * The admin backend reads and updates this collection but does NOT
 * own user creation or authentication (that's handled by the user backend).
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    profileImage: {
      type: String,
      default: null,
    },
    // Authentication provider
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
    googleId: {
      type: String,
      default: null,
      select: false, // sensitive — not returned to admin UI
    },
    // Verification / account status
    verificationStatus: {
      type: String,
      enum: ['active_unverified', 'active_verified', 'deactivated'],
      default: 'active_unverified',
    },
    // Password for local auth
    password: {
      type: String,
      select: false, // never returned in queries by default
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // Academic info
    enrollmentNumber: {
      type: String,
      trim: true,
      default: null,
    },
    program: {
      type: String,
      trim: true,
      default: null,
    },
    department: {
      type: String,
      trim: true,
      default: null,
    },
    branch: {
      type: String,
      trim: true,
      default: null,
    },
    year: {
      type: Number,
      min: 1,
      max: 6,
      default: null,
    },
    // Deactivation metadata
    deactivatedAt: {
      type: Date,
      default: null,
    },
    deactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    collegeEmail: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common query patterns
// Note: email already has a unique index from schema definition
userSchema.index({ verificationStatus: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ name: 'text', email: 'text' });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
