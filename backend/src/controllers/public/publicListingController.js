const Listing = require('../../models/Listing');

// @desc    Get all active listings (with pagination and filters)
// @route   GET /api/v1/listings
// @access  Public
exports.getListings = async (req, res, next) => {
  try {
    const { category, condition, search } = req.query;
    
    // Build query
    const query = { status: 'active' };
    
    if (category) {
      query.category = category; // assuming category ID is passed
    }
    
    if (condition) {
      query.condition = condition;
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    const listings = await Listing.find(query)
      .populate('seller', 'name avatarUrl phone')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(50);
      
    res.status(200).json({
      success: true,
      data: listings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single listing
// @route   GET /api/v1/listings/:id
// @access  Public
exports.getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('seller', 'name avatarUrl phone')
      .populate('category', 'name');
      
    if (!listing) {
      res.status(404);
      throw new Error('Listing not found');
    }
    
    res.status(200).json({
      success: true,
      data: listing
    });
  } catch (error) {
    next(error);
  }
};
