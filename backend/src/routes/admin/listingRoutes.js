const express = require('express');
const { getListings, getListingById, removeListing, restoreListing } = require('../../controllers/admin/listingController');
const { protect } = require('../../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getListings);
router.get('/:id', getListingById);
router.patch('/:id/remove', removeListing);
router.patch('/:id/restore', restoreListing);

module.exports = router;
