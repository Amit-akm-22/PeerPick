/**
 * Catch-all 404 handler for unmatched routes.
 * Must be placed AFTER all route registrations in app.js.
 */
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = { notFound };
