const express = require('express');
const {
  sendRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
  checkRequest,
} = require('../../controllers/public/requestController');
const { protectUser } = require('../../middleware/authMiddleware');

const router = express.Router();

// All routes require login
router.use(protectUser);

router.post('/',                         sendRequest);          // POST   /api/v1/requests
router.get('/received',                  getReceivedRequests);  // GET    /api/v1/requests/received
router.get('/sent',                      getSentRequests);      // GET    /api/v1/requests/sent
router.get('/check/:listingId',          checkRequest);         // GET    /api/v1/requests/check/:listingId
router.patch('/:id/accept',              acceptRequest);        // PATCH  /api/v1/requests/:id/accept
router.patch('/:id/reject',              rejectRequest);        // PATCH  /api/v1/requests/:id/reject

module.exports = router;
