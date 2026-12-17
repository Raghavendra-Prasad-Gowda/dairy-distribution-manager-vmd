const express = require('express');
const controller = require('../controllers/brands.controller');
const { requireAdmin, requireFullAdmin, requireSuperAdmin } = require('../middleware/auth');

const router = express.Router();

// Brand names are non-sensitive, but limiting reads to admin prevents
// salesman/dispatcher from probing the endpoint directly — they get brand
// data indirectly where needed (e.g. via /salespeople/:id/prices).
router.get('/',                        requireAdmin, controller.getAll);
router.patch('/reorder',               requireFullAdmin, controller.reorder);
router.post('/',                       requireSuperAdmin, controller.create);
router.post('/:id/copy-products',      requireFullAdmin, controller.copyProducts);
router.put('/:id',                     requireFullAdmin, controller.update);

module.exports = router;
