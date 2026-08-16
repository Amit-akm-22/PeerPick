const Category = require('../models/Category');
const Listing = require('../models/Listing');
const AuditLog = require('../models/AuditLog');
const slugify = require('slugify');

const getCategories = async (query) => {
  const filter = {};
  if (query.status) filter.status = query.status;

  const categories = await Category.find(filter).sort({ name: 1 }).lean();

  // Attach live listing counts via aggregation
  const counts = await Listing.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = counts.reduce((acc, c) => {
    acc[c._id?.toString()] = c.count;
    return acc;
  }, {});

  return categories.map((cat) => ({
    ...cat,
    listingCount: countMap[cat._id.toString()] || 0,
  }));
};

const createCategory = async (data, adminId) => {
  const slug = slugify(data.name, { lower: true, strict: true });
  const category = await Category.create({ ...data, slug, createdBy: adminId });

  await AuditLog.create({
    adminId,
    action: 'ADMIN_CREATED_CATEGORY',
    entityType: 'Category',
    entityId: category._id,
    metadata: { categoryName: category.name },
  });

  return category;
};

const updateCategory = async (categoryId, data, adminId) => {
  const updateData = { ...data, updatedBy: adminId };
  if (data.name) {
    updateData.slug = slugify(data.name, { lower: true, strict: true });
  }

  const category = await Category.findByIdAndUpdate(categoryId, updateData, {
    new: true,
    runValidators: true,
  });
  if (!category) return null;

  await AuditLog.create({
    adminId,
    action: 'ADMIN_UPDATED_CATEGORY',
    entityType: 'Category',
    entityId: categoryId,
    metadata: { categoryName: category.name },
  });

  return category;
};

/**
 * Safe delete — refuses if any listing is using this category.
 * @returns {{ deleted: boolean, listingCount: number, category }}
 */
const deleteCategory = async (categoryId, adminId) => {
  const listingCount = await Listing.countDocuments({ category: categoryId });
  if (listingCount > 0) {
    return { deleted: false, listingCount };
  }

  const category = await Category.findByIdAndDelete(categoryId);
  if (!category) return { deleted: false, listingCount: 0, notFound: true };

  await AuditLog.create({
    adminId,
    action: 'ADMIN_DELETED_CATEGORY',
    entityType: 'Category',
    entityId: categoryId,
    metadata: { categoryName: category.name },
  });

  return { deleted: true, listingCount: 0, category };
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
