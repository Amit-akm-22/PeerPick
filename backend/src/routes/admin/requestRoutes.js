const express = require('express');
const { getRequests, getRequestById } = require('../../controllers/admin/requestController');
const { protect } = require('../../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getRequests);
router.get('/:id', getRequestById);

module.exports = router;
