const { body } = require('express-validator');

const createCategoryValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Category name is required.')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),
  body('icon')
    .optional({ nullable: true })
    .isString().withMessage('icon must be a string.'),
  body('status')
    .optional()
    .isIn(['active', 'inactive']).withMessage('status must be active or inactive.'),
];

const updateCategoryValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Name cannot be empty.')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),
  body('status')
    .optional()
    .isIn(['active', 'inactive']).withMessage('status must be active or inactive.'),
];

module.exports = { createCategoryValidator, updateCategoryValidator };
