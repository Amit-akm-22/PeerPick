const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT.
 * @param {string} id   - MongoDB ObjectId (admin or user)
 * @param {string} role - Role string (e.g. 'user', 'admin', 'super_admin')
 * @returns {string} Signed JWT token
 */
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Set the JWT as an HttpOnly cookie on the response.
 * @param {Response} res  - Express response object
 * @param {string}   token - JWT string
 */
const setTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('adminToken', token, {
    httpOnly: true,
    secure: isProduction || process.env.COOKIE_SECURE === 'true',
    sameSite: process.env.COOKIE_SAME_SITE || 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    path: '/',
  });
};

/**
 * Clear the admin token cookie.
 * @param {Response} res
 */
const clearTokenCookie = (res) => {
  res.cookie('adminToken', '', {
    httpOnly: true,
    expires: new Date(0),
    path: '/',
  });
};

module.exports = { generateToken, setTokenCookie, clearTokenCookie };
