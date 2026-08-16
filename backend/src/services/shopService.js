const Shop = require('../models/Shop');
const AuditLog = require('../models/AuditLog');
const { getPagination, buildPaginationResponse } = require('../utils/pagination');

const getShops = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.locationTag) filter.locationTags = query.locationTag;
  if (query.productTag) filter.productTypeTags = query.productTag;

  if (query.search) {
    const regex = new RegExp(query.search, 'i');
    filter.$or = [{ name: regex }, { address: regex }, { description: regex }];
  }

  const [shops, total] = await Promise.all([
    Shop.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-products') // exclude full product list from table view
      .lean(),
    Shop.countDocuments(filter),
  ]);

  return buildPaginationResponse(shops, total, page, limit);
};

const getShopById = async (id) => {
  return Shop.findById(id).populate('createdBy', 'name email').populate('updatedBy', 'name email').lean();
};

const createShop = async (data, adminId) => {
  const shop = await Shop.create({ ...data, createdBy: adminId });

  await AuditLog.create({
    adminId,
    action: 'ADMIN_CREATED_SHOP',
    entityType: 'Shop',
    entityId: shop._id,
    metadata: { shopName: shop.name },
  });

  return shop;
};

const updateShop = async (shopId, data, adminId) => {
  const shop = await Shop.findByIdAndUpdate(
    shopId,
    { ...data, updatedBy: adminId },
    { new: true, runValidators: true }
  );
  if (!shop) return null;

  await AuditLog.create({
    adminId,
    action: 'ADMIN_UPDATED_SHOP',
    entityType: 'Shop',
    entityId: shopId,
    metadata: { shopName: shop.name, updatedFields: Object.keys(data) },
  });

  return shop;
};

const deleteShop = async (shopId, adminId) => {
  const shop = await Shop.findByIdAndDelete(shopId);
  if (!shop) return null;

  await AuditLog.create({
    adminId,
    action: 'ADMIN_DELETED_SHOP',
    entityType: 'Shop',
    entityId: shopId,
    metadata: { shopName: shop.name },
  });

  return shop;
};

module.exports = { getShops, getShopById, createShop, updateShop, deleteShop };
