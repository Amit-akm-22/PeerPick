const express = require('express');
const { login, register, logout, getMe, googleLogin, verifyCollegeGoogle } = require('../../controllers/public/publicAuthController');
// We need a user protect middleware. We can modify the existing authMiddleware or create a new one.
const { protectUser } = require('../../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.post('/google', googleLogin);
router.post('/logout', protectUser, logout);
router.get('/me', getMe);
router.post('/verify-college-google', protectUser, verifyCollegeGoogle);

module.exports = router;
