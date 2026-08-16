const express = require('express');
const router = express.Router();
const { protectUser } = require('../../middleware/authMiddleware');
const {
  getNotifications,
  markAsRead,
  markAllAsRead
} = require('../../controllers/public/notificationController');

router.use(protectUser);

router.get('/', getNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

module.exports = router;
