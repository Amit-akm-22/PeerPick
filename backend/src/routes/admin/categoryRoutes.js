const express = require('express');
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../../controllers/admin/categoryController');
const { protect } = require('../../middleware/authMiddleware');
const { createCategoryValidator, updateCategoryValidator } = require('../../validators/categoryValidator');

const router = express.Router();

router.use(protect);

router.get('/', getCategories);
router.post('/', createCategoryValidator, createCategory);
router.patch('/:id', updateCategoryValidator, updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
