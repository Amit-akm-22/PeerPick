const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  getMyListings,
  createListing,
  markListingAsSold,
  deleteListing,
  updateListing,
  deleteAccount,
} = require('../../controllers/public/publicUserController');
const { protectUser } = require('../../middleware/authMiddleware');

const router = express.Router();

// Profile
router.get('/me', protectUser, getMyProfile);
router.patch('/me', protectUser, updateMyProfile);
router.delete('/me', protectUser, deleteAccount);
router.get('/me/listings', protectUser, getMyListings);

// Listing management (seller actions)
router.post('/listings', protectUser, createListing);
router.patch('/listings/:id/sold', protectUser, markListingAsSold);
router.patch('/listings/:id', protectUser, updateListing);
router.delete('/listings/:id', protectUser, deleteListing);

module.exports = router;
