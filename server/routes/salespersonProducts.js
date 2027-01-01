const express = require('express');
const controller = require('../controllers/salespersonProducts.controller');
const { requireFullAdmin } = require('../middleware/auth');

const { bulkWriteLimiter } = require('../middleware/rateLimits');

const router = express.Router();

router.get('/:id/products', controller.getProducts);
// Enabling/disabling products per salesman is part of price/product setup — not the accountant.
router.post('/:id/products/bulk', requireFullAdmin, bulkWriteLimiter, controller.bulkUpdate);
router.post(
  '/products/bulk-update',
  requireFullAdmin,
  bulkWriteLimiter,
  controller.bulkUpdateMultipleSalesmen
);

module.exports = router;
