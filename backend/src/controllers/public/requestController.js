const ConnectRequest = require('../../models/ConnectRequest');
const Listing        = require('../../models/Listing');
const User           = require('../../models/User');
const Notification   = require('../../models/Notification');

// ─── Helper: relative time ────────────────────────────────────────────────────
function relativeTime(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  const weeks = Math.floor(diff / 604800000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return `${weeks}w ago`;
}

// ─── POST /api/v1/requests  ───────────────────────────────────────────────────
// Buyer sends a connect request on a listing
exports.sendRequest = async (req, res, next) => {
  try {
    const { listingId, message } = req.body;
    if (!listingId) {
      res.status(400); throw new Error('listingId is required.');
    }

    const listing = await Listing.findById(listingId).populate('seller', '_id');
    if (!listing) { res.status(404); throw new Error('Listing not found.'); }

    const sellerId = listing.seller?._id || listing.seller;
    const buyerId  = req.user._id;

    // Can't request your own listing
    if (String(sellerId) === String(buyerId)) {
      res.status(400); throw new Error("You can't request your own listing.");
    }

    // Only one active request per listing per buyer
    const existing = await ConnectRequest.findOne({
      listing: listingId,
      buyer: buyerId,
      status: { $in: ['pending', 'accepted'] },
    });
    if (existing) {
      res.status(409); throw new Error('You already have an active request for this listing.');
    }

    const request = await ConnectRequest.create({
      buyer:   buyerId,
      seller:  sellerId,
      listing: listingId,
      message: message?.trim() || null,
    });

    await Notification.create({
      recipient: sellerId,
      type: 'request_received',
      relatedRequest: request._id,
      listing: listingId,
      message: `${req.user.name || 'Someone'} sent a connect request for "${listing.title}".`
    });

    res.status(201).json({ success: true, data: request });
  } catch (err) { next(err); }
};

// ─── GET /api/v1/requests/received  ──────────────────────────────────────────
// Seller sees all requests on their listings
exports.getReceivedRequests = async (req, res, next) => {
  try {
    const requests = await ConnectRequest.find({ seller: req.user._id })
      .sort({ createdAt: -1 })
      .populate('buyer',   'name email phone profileImage verificationStatus')
      .populate('listing', 'title images status');

  const data = requests.map(r => ({
      _id:          r._id,
      status:       r.status,
      message:      r.message,
      time:         relativeTime(r.createdAt),
      listing: {
        _id:    r.listing?._id,
        title:  r.listing?.title || 'Unknown Listing',
        image:  r.listing?.images?.[0] || null,
        // If listing doc is null (deleted), expose 'deleted' status
        status: r.listing ? (r.listing.status || 'active') : 'deleted',
      },
      buyer: {
        _id:      r.buyer?._id,
        name:     r.buyer?.name || 'Unknown',
        verified: r.buyer?.verificationStatus === 'active_verified',
        initial:  (r.buyer?.name || '?').charAt(0).toUpperCase(),
        // Phone and email are only revealed after acceptance
        phone:    r.status === 'accepted' ? (r.buyer?.phone || null) : null,
        email:    r.status === 'accepted' ? (r.buyer?.email || null) : null,
      },
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ─── GET /api/v1/requests/sent  ──────────────────────────────────────────────
// Buyer sees all requests they have sent
exports.getSentRequests = async (req, res, next) => {
  try {
    const requests = await ConnectRequest.find({ buyer: req.user._id })
      .sort({ createdAt: -1 })
      .populate('seller',  'name email phone profileImage verificationStatus')
      .populate('listing', 'title images status');

    const data = requests.map(r => ({
      _id:     r._id,
      status:  r.status,
      message: r.message,
      time:    relativeTime(r.createdAt),
      listing: {
        _id:    r.listing?._id,
        title:  r.listing?.title || 'Unknown Listing',
        image:  r.listing?.images?.[0] || null,
        status: r.listing?.status || 'deleted',
      },
      seller: {
        _id:      r.seller?._id,
        name:     r.seller?.name || 'Unknown',
        verified: r.seller?.verificationStatus === 'active_verified',
        initial:  (r.seller?.name || '?').charAt(0).toUpperCase(),
        // Contact only shown after seller accepts
        phone:    r.status === 'accepted' ? (r.seller?.phone || null) : null,
        email:    r.status === 'accepted' ? (r.seller?.email || null) : null,
      },
    }));

    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// ─── PATCH /api/v1/requests/:id/accept  ──────────────────────────────────────
exports.acceptRequest = async (req, res, next) => {
  try {
    const request = await ConnectRequest.findById(req.params.id);
    if (!request) { res.status(404); throw new Error('Request not found.'); }
    if (String(request.seller) !== String(req.user._id)) {
      res.status(403); throw new Error('Not authorised.');
    }
    if (request.status !== 'pending') {
      res.status(400); throw new Error(`Request is already ${request.status}.`);
    }
    // Block if listing no longer exists (was deleted)
    const listing = await Listing.findById(request.listing);
    if (!listing) {
      res.status(400); throw new Error('This listing has been deleted. You cannot approve requests for deleted listings.');
    }
    request.status          = 'accepted';
    request.statusChangedAt = new Date();
    await request.save();

    await request.populate('listing', 'title');
    await request.populate('buyer', 'email phone');

    await Notification.create({
      recipient: request.buyer,
      type: 'request_accepted',
      relatedRequest: request._id,
      listing: request.listing._id,
      message: `Your connect request for "${request.listing.title}" was approved by the seller! Their contact details are now visible.`
    });

    res.json({ 
      success: true, 
      data: { 
        status: 'accepted',
        buyerEmail: request.buyer.email,
        buyerPhone: request.buyer.phone
      } 
    });
  } catch (err) { next(err); }
};

// ─── PATCH /api/v1/requests/:id/reject  ──────────────────────────────────────
exports.rejectRequest = async (req, res, next) => {
  try {
    const request = await ConnectRequest.findById(req.params.id);
    if (!request) { res.status(404); throw new Error('Request not found.'); }
    if (String(request.seller) !== String(req.user._id)) {
      res.status(403); throw new Error('Not authorised.');
    }
    if (request.status !== 'pending') {
      res.status(400); throw new Error(`Request is already ${request.status}.`);
    }
    request.status          = 'rejected';
    request.statusChangedAt = new Date();
    await request.save();

    await request.populate('listing', 'title');

    await Notification.create({
      recipient: request.buyer,
      type: 'request_rejected',
      relatedRequest: request._id,
      listing: request.listing._id,
      message: `Your connect request for "${request.listing.title}" was declined by the seller.`
    });

    res.json({ success: true, data: { status: 'rejected' } });
  } catch (err) { next(err); }
};

// ─── GET /api/v1/requests/check/:listingId  ──────────────────────────────────
// Check if logged-in buyer already sent a request for this listing
exports.checkRequest = async (req, res, next) => {
  try {
    const existing = await ConnectRequest.findOne({
      listing: req.params.listingId,
      buyer:   req.user._id,
    }).select('status');
    res.json({ success: true, data: existing || null });
  } catch (err) { next(err); }
};
