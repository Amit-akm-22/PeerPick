const requestService = require('../../services/requestService');

/**
 * GET /api/admin/requests
 */
const getRequests = async (req, res, next) => {
  try {
    const result = await requestService.getRequests(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/requests/:id
 */
const getRequestById = async (req, res, next) => {
  try {
    const request = await requestService.getRequestById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRequests, getRequestById };
