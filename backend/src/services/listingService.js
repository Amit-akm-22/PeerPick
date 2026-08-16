const Listing = require('../models/Listing');
const ConnectRequest = require('../models/ConnectRequest');
const AuditLog = require('../models/AuditLog');
const { getPagination, buildPaginationResponse } = require('../utils/pagination');

const getListings = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.condition) filter.condition = query.condition;

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  let sortQuery = { createdAt: -1 };
  if (query.sort === 'price_asc') sortQuery = { price: 1 };
  if (query.sort === 'price_desc') sortQuery = { price: -1 };

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .sort(sortQuery)
      .skip(skip)
      .limit(limit)
      .populate('seller', 'name email profileImage')
      .populate('category', 'name slug')
      .lean(),
    Listing.countDocuments(filter),
  ]);

  return buildPaginationResponse(listings, total, page, limit);
};

const getListingById = async (id) => {
  const listing = await Listing.findById(id)
    .populate('seller', 'name email phone profileImage verificationStatus')
    .populate('category', 'name slug')
    .populate('removedBy', 'name email')
    .lean();

  if (!listing) return null;

  const relatedRequests = await ConnectRequest.find({ listing: id })
    .sort({ createdAt: -1 })
    .populate('buyer', 'name email profileImage')
    .populate('seller', 'name email')
    .lean();

  return { ...listing, relatedRequests };
};

const removeListing = async (listingId, adminId, reason) => {
  const listing = await Listing.findByIdAndUpdate(
    listingId,
    { status: 'removed', removedBy: adminId, removedAt: new Date(), removalReason: reason || null },
    { new: true }
  );
  if (!listing) return null;

  // Close any pending requests for this listing
  await ConnectRequest.updateMany(
    { listing: listingId, status: 'pending' },
    { status: 'closed_removed', statusChangedAt: new Date() }
  );

  await AuditLog.create({
    adminId,
    action: 'ADMIN_REMOVED_LISTING',
    entityType: 'Listing',
    entityId: listingId,
    metadata: { reason: reason || null, listingTitle: listing.title },
  });

  return listing;
};

const restoreListing = async (listingId, adminId) => {
  const listing = await Listing.findByIdAndUpdate(
    listingId,
    { status: 'active', removedBy: null, removedAt: null, removalReason: null, restoredBy: adminId, restoredAt: new Date() },
    { new: true }
  );
  if (!listing) return null;

  await AuditLog.create({
    adminId,
    action: 'ADMIN_RESTORED_LISTING',
    entityType: 'Listing',
    entityId: listingId,
    metadata: { listingTitle: listing.title },
  });

  return listing;
};

module.exports = { getListings, getListingById, removeListing, restoreListing };
