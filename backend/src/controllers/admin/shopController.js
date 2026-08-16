const { validationResult } = require('express-validator');
const shopService = require('../../services/shopService');

/**
 * GET /api/admin/shops
 */
const getShops = async (req, res, next) => {
  try {
    const result = await shopService.getShops(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/shops/:id
 */
const getShopById = async (req, res, next) => {
  try {
    const shop = await shopService.getShopById(req.params.id);
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });
    res.status(200).json({ success: true, data: shop });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/admin/shops
 */
const createShop = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const shop = await shopService.createShop(req.body, req.admin._id);
    res.status(201).json({ success: true, message: 'Shop created.', data: shop });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/shops/:id
 */
const updateShop = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const shop = await shopService.updateShop(req.params.id, req.body, req.admin._id);
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });
    res.status(200).json({ success: true, message: 'Shop updated.', data: shop });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/shops/:id
 */
const deleteShop = async (req, res, next) => {
  try {
    const shop = await shopService.deleteShop(req.params.id, req.admin._id);
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });
    res.status(200).json({ success: true, message: 'Shop deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getShops, getShopById, createShop, updateShop, deleteShop };
