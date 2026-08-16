const express = require('express');
const { getShops, getShopById, createShop, updateShop, deleteShop } = require('../../controllers/admin/shopController');
const { protect } = require('../../middleware/authMiddleware');
const { createShopValidator, updateShopValidator } = require('../../validators/shopValidator');

const router = express.Router();

router.use(protect);

router.get('/', getShops);
router.get('/:id', getShopById);
router.post('/', createShopValidator, createShop);
router.patch('/:id', updateShopValidator, updateShop);
router.delete('/:id', deleteShop);

module.exports = router;
