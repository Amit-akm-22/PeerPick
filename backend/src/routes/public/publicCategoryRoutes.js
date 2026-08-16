const express = require('express');
const router = express.Router();
const { getCategories } = require('../../controllers/public/publicCategoryController');

router.get('/', getCategories);

module.exports = router;
