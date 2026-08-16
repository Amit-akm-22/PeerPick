const User = require('../../models/User');
const Listing = require('../../models/Listing');
const ConnectRequest = require('../../models/ConnectRequest');

// @desc    Get my profile
// @route   GET /api/v1/users/me
// @access  Private
exports.getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update my profile
// @route   PATCH /api/v1/users/me
// @access  Private
exports.updateMyProfile = async (req, res, next) => {
  try {
    const { name, phone, profileImage, program, department, branch, year, enrollmentNumber } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, profileImage, program, department, branch, year, enrollmentNumber },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my listings
// @route   GET /api/v1/users/me/listings
// @access  Private
exports.getMyListings = async (req, res, next) => {
  try {
    const listings = await Listing.find({ seller: req.user._id })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: listings });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new listing
// @route   POST /api/v1/listings
// @access  Private
exports.createListing = async (req, res, next) => {
  try {
    if (req.user.verificationStatus !== 'active_verified') {
      res.status(403);
      throw new Error('Only verified users can create listings. Please verify your college email first.');
    }

    let { title, description, price, images, category, condition, pickupLocation } = req.body;
    
    // Resolve category by name since frontend sends string names like "Electronics"
    const Category = require('../../models/Category');
    const categoryDoc = await Category.findOne({ name: category });
    if (!categoryDoc) {
      res.status(400);
      throw new Error(`Invalid category: ${category}`);
    }
    
    // Map frontend conditions to backend enum
    const conditionMap = {
      'new': 'new',
      'like_new': 'like_new',
      'used': 'good',
      'well_used': 'fair'
    };
    
    const mappedCondition = conditionMap[condition] || 'good';

    const listing = await Listing.create({
      title,
      description,
      price,
      images: images || [],
      category: categoryDoc._id,
      condition: mappedCondition,
      pickupLocation,
      seller: req.user._id,
    });
    res.status(201).json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark my listing as sold
// @route   PATCH /api/v1/listings/:id/sold
// @access  Private
exports.markListingAsSold = async (req, res, next) => {
  try {
    const listing = await Listing.findOne({ _id: req.params.id, seller: req.user._id });
    if (!listing) {
      res.status(404);
      throw new Error('Listing not found or not yours');
    }
    listing.status = 'sold';
    await listing.save();

    // Find all open connect requests for this listing
    const openRequests = await ConnectRequest.find({
      listing: listing._id,
      status: { $in: ['pending', 'accepted'] },
    });

    // Close all open requests and notify buyers
    if (openRequests.length > 0) {
      const Notification = require('../../models/Notification');

      await ConnectRequest.updateMany(
        { listing: listing._id, status: { $in: ['pending', 'accepted'] } },
        { $set: { status: 'closed_sold', statusChangedAt: new Date() } }
      );

      // Send a notification to each unique buyer
      const notifications = openRequests.map(r => ({
        recipient: r.buyer,
        type: 'request_rejected', // using 'rejected' type for the general rejection notice
        relatedRequest: r._id,
        listing: listing._id,
        message: `The listing "${listing.title}" has been marked as sold by the seller. Your connect request has been closed.`,
      }));
      await Notification.insertMany(notifications);
    }

    res.status(200).json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete my listing
// @route   DELETE /api/v1/users/listings/:id
// @access  Private
exports.deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findOne({ _id: req.params.id, seller: req.user._id });
    if (!listing) {
      res.status(404);
      throw new Error('Listing not found or not yours');
    }

    // Find all open connect requests for this listing BEFORE deleting it
    const openRequests = await ConnectRequest.find({
      listing: listing._id,
      status: { $in: ['pending', 'accepted'] },
    });

    // Close all open requests and notify buyers
    if (openRequests.length > 0) {
      const Notification = require('../../models/Notification');

      await ConnectRequest.updateMany(
        { listing: listing._id, status: { $in: ['pending', 'accepted'] } },
        { $set: { status: 'closed_removed', statusChangedAt: new Date() } }
      );

      // Send a notification to each unique buyer
      const notifications = openRequests.map(r => ({
        recipient: r.buyer,
        type: 'request_rejected',
        relatedRequest: r._id,
        listing: listing._id,
        message: `The listing "${listing.title}" was removed by the seller. Your connect request has been closed.`,
      }));
      await Notification.insertMany(notifications);
    }

    await listing.deleteOne();
    res.status(200).json({ success: true, message: 'Listing deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update my listing
// @route   PATCH /api/v1/users/listings/:id
// @access  Private
exports.updateListing = async (req, res, next) => {
  try {
    const { title, description, price, images, condition, pickupLocation } = req.body;
    const listing = await Listing.findOne({ _id: req.params.id, seller: req.user._id });
    if (!listing) {
      res.status(404);
      throw new Error('Listing not found or not yours');
    }
    if (title)          listing.title          = title;
    if (description)    listing.description    = description;
    if (price != null)  listing.price          = price;
    if (images)         listing.images         = images;
    if (condition)      listing.condition      = condition;
    if (pickupLocation) listing.pickupLocation = pickupLocation;
    await listing.save();
    res.status(200).json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete my account
// @route   DELETE /api/v1/users/me
// @access  Private
exports.deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;
    // Delete all listings
    await Listing.deleteMany({ seller: userId });
    // Delete all connect requests (as buyer or seller)
    await ConnectRequest.deleteMany({ $or: [{ buyer: userId }, { seller: userId }] });
    // Delete the user
    await User.findByIdAndDelete(userId);
    // Clear cookie
    res.cookie('jwt_user', '', { httpOnly: true, expires: new Date(0) });
    res.status(200).json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};
