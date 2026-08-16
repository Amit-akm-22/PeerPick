const express = require('express');
const { getStats, getUserGrowth, getListingStats, getRequestStats } = require('../../controllers/admin/dashboardController');
const { protect } = require('../../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/user-growth', getUserGrowth);
router.get('/listing-stats', getListingStats);
router.get('/request-stats', getRequestStats);

module.exports = router;
