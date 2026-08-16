const express = require('express');
const { getReports, getReportById, updateReport } = require('../../controllers/admin/reportController');
const { protect } = require('../../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getReports);
router.get('/:id', getReportById);
router.patch('/:id', updateReport);

module.exports = router;
