const express = require('express');
const { getUsers, getUserById, deactivateUser, reactivateUser } = require('../../controllers/admin/userController');
const { protect } = require('../../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getUsers);
router.get('/:id', getUserById);
router.patch('/:id/deactivate', deactivateUser);
router.patch('/:id/reactivate', reactivateUser);

module.exports = router;
