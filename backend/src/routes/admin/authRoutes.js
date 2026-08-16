const express = require('express');
const rateLimit = require('express-rate-limit');
const { loginValidator } = require('../../validators/authValidator');
const { changePasswordValidator } = require('../../validators/userValidator');
const { login, logout, getMe, changePassword } = require('../../controllers/admin/authController');
const { protect } = require('../../middleware/authMiddleware');

const router = express.Router();

// Brute-force protection on login endpoint
const loginLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 15,
  message: { success: false, message: 'Too many login attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, loginValidator, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.patch('/password', protect, changePasswordValidator, changePassword);

module.exports = router;
