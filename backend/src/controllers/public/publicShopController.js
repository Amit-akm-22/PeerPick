const Shop = require('../../models/Shop');

// @desc    Get all active shops
// @route   GET /api/v1/shops
// @access  Public
exports.getShops = async (req, res, next) => {
  try {
    const shops = await Shop.find({ status: 'active' }).sort({ createdAt: -1 });

    // Map to the shape the frontend expects
    const data = shops.map(formatShop);

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single shop
// @route   GET /api/v1/shops/:id
// @access  Public
exports.getShop = async (req, res, next) => {
  try {
    const shop = await Shop.findById(req.params.id);

    if (!shop || shop.status !== 'active') {
      res.status(404);
      throw new Error('Shop not found');
    }

    res.status(200).json({ success: true, data: formatShop(shop) });
  } catch (error) {
    next(error);
  }
};

// Helper: normalise DB fields → frontend-friendly shape
function formatShop(shop) {
  return {
    _id: shop._id,
    name: shop.name,
    description: shop.description,
    address: (shop.locationTags && shop.locationTags.length > 0) ? shop.locationTags.join(', ') : shop.address,
    phone: shop.ownerContact,
    location: (shop.locationTags || [])[0] || '',
    tags: shop.productTypeTags || [],
    imageUrl: (shop.images || [])[0] || null,
    googleMapsLink: shop.googleMapsLink,
    latitude: shop.latitude,
    longitude: shop.longitude,
    // catalog: each product mapped to { name, price, imageUrl }
    catalog: (shop.products || []).map(p => ({
      _id: p._id,
      name: p.productName,
      price: p.price,
      imageUrl: p.image,
      description: p.description,
    })),
    createdAt: shop.createdAt,
  };
}
