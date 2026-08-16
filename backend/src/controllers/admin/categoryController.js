const { validationResult } = require('express-validator');
const categoryService = require('../../services/categoryService');

/**
 * GET /api/admin/categories
 */
const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryService.getCategories(req.query);
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/categories
 */
const createCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const category = await categoryService.createCategory(req.body, req.admin._id);
    res.status(201).json({ success: true, message: 'Category created.', data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/categories/:id
 */
const updateCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const category = await categoryService.updateCategory(req.params.id, req.body, req.admin._id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.status(200).json({ success: true, message: 'Category updated.', data: category });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/categories/:id
 */
const deleteCategory = async (req, res, next) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id, req.admin._id);

    if (result.notFound) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    if (!result.deleted) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete: ${result.listingCount} listing(s) are using this category.`,
        listingCount: result.listingCount,
      });
    }

    res.status(200).json({ success: true, message: 'Category deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
