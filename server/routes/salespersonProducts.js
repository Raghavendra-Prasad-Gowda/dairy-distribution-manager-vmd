const express = require('express');
const controller = require('../controllers/salespersonProducts.controller');
const { requireFullAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/:id/products',            controller.getProducts);
// Enabling/disabling products per salesman is part of price/product setup — not the accountant.
router.post('/:id/products/bulk',      requireFullAdmin, controller.bulkUpdate);
router.post('/products/bulk-update',   requireFullAdmin, controller.bulkUpdateMultipleSalesmen);

module.exports = router;
