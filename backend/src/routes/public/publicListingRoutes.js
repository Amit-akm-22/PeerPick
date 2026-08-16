const express = require('express');
const { getListings, getListing } = require('../../controllers/public/publicListingController');

const router = express.Router();

router.get('/', getListings);
router.get('/:id', getListing);

module.exports = router;
