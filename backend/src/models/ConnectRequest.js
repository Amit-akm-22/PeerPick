const mongoose = require('mongoose');

const connectRequestSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'closed_sold', 'closed_removed'],
      default: 'pending',
    },
    // Optional message from the buyer when sending the request
    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    // Seller's response note when accepting or rejecting
    responseNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    // When the status was last changed
    statusChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
connectRequestSchema.index({ buyer: 1 });
connectRequestSchema.index({ seller: 1 });
connectRequestSchema.index({ listing: 1 });
connectRequestSchema.index({ status: 1 });
connectRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ConnectRequest', connectRequestSchema);
