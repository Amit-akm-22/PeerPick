const { body } = require('express-validator');

const shopProductValidator = [
  body('products').optional().isArray().withMessage('products must be an array.'),
  body('products.*.productName')
    .notEmpty().withMessage('Product name is required.'),
  body('products.*.price')
    .optional({ nullable: true })
    .isNumeric().withMessage('Price must be a number.')
    .isFloat({ min: 0 }).withMessage('Price cannot be negative.'),
  body('products.*.availability')
    .optional()
    .isBoolean().withMessage('availability must be a boolean.'),
];

const createShopValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Shop name is required.')
    .isLength({ max: 200 }).withMessage('Shop name cannot exceed 200 characters.'),
  body('address')
    .optional()
    .trim()
    .notEmpty().withMessage('Address cannot be empty if provided.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters.'),
  body('ownerContact')
    .optional({ nullable: true })
    .isLength({ max: 200 }).withMessage('Owner contact too long.'),
  body('locationTags')
    .optional()
    .isArray().withMessage('locationTags must be an array.'),
  body('productTypeTags')
    .optional()
    .isArray().withMessage('productTypeTags must be an array.'),
  body('status')
    .optional()
    .isIn(['active', 'inactive']).withMessage('status must be active or inactive.'),
  ...shopProductValidator,
];

const updateShopValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Shop name cannot be empty.')
    .isLength({ max: 200 }).withMessage('Shop name cannot exceed 200 characters.'),
  body('address')
    .optional()
    .trim()
    .notEmpty().withMessage('Address cannot be empty.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters.'),
  body('status')
    .optional()
    .isIn(['active', 'inactive']).withMessage('status must be active or inactive.'),
  body('locationTags')
    .optional()
    .isArray().withMessage('locationTags must be an array.'),
  body('productTypeTags')
    .optional()
    .isArray().withMessage('productTypeTags must be an array.'),
  ...shopProductValidator,
];

module.exports = { createShopValidator, updateShopValidator };
