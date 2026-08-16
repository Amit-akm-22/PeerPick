const mongoose = require('mongoose');

const shopProductSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    price: {
      type: Number,
      min: 0,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    category: {
      type: String,
      trim: true,
      default: null,
    },
    availability: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const shopSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },
    address: {
      type: String,
      trim: true,
      maxlength: 500,
      default: 'Campus',
    },
    ownerName: {
      type: String,
      trim: true,
      maxlength: 200,
      default: null,
    },
    ownerContact: {
      type: String,
      trim: true,
      maxlength: 200,
      default: null,
    },
    locationTags: [
      {
        type: String,
        trim: true,
      },
    ],
    productTypeTags: [
      {
        type: String,
        trim: true,
      },
    ],
    images: [
      {
        type: String,
      },
    ],
    googleMapsLink: {
      type: String,
      trim: true,
      default: null,
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    products: [shopProductSchema],
    // Who created/updated this shop entry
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
  }
);

// Indexes
shopSchema.index({ status: 1 });
shopSchema.index({ locationTags: 1 });
shopSchema.index({ productTypeTags: 1 });
shopSchema.index({ name: 'text', description: 'text', address: 'text' });

module.exports = mongoose.model('Shop', shopSchema);
