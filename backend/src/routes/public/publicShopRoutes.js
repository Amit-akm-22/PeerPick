const express = require('express');
const { getShops, getShop } = require('../../controllers/public/publicShopController');

const router = express.Router();

router.get('/', getShops);
router.get('/:id', getShop);

module.exports = router;
