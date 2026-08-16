const listingService = require('../../services/listingService');

/**
 * GET /api/admin/listings
 */
const getListings = async (req, res, next) => {
  try {
    const result = await listingService.getListings(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/listings/:id
 */
const getListingById = async (req, res, next) => {
  try {
    const listing = await listingService.getListingById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    res.status(200).json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/listings/:id/remove
 */
const removeListing = async (req, res, next) => {
  try {
    const listing = await listingService.removeListing(req.params.id, req.admin._id, req.body.reason);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    res.status(200).json({ success: true, message: 'Listing removed.', data: listing });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/listings/:id/restore
 */
const restoreListing = async (req, res, next) => {
  try {
    const listing = await listingService.restoreListing(req.params.id, req.admin._id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }
    res.status(200).json({ success: true, message: 'Listing restored.', data: listing });
  } catch (error) {
    next(error);
  }
};

module.exports = { getListings, getListingById, removeListing, restoreListing };
