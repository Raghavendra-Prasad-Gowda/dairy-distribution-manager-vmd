const router = require('express').Router();
const controller = require('../controllers/products.controller');
const { requireFullAdmin } = require('../middleware/auth');

// Order matters: the literal `/salesperson-global` and `/reorder` paths must be
// registered before the `/:id` param routes so they aren't captured as an :id.
router.get('/',                          controller.getAll);
router.get('/salesperson-global',        controller.getSalespersonGlobal);
// Reads above are open to the accountant; every write below is product/price edit,
// so it is admin/superadmin only (requireFullAdmin).
router.patch('/salesperson-global',      requireFullAdmin, controller.updateSalespersonGlobal);
router.patch('/reorder',                 requireFullAdmin, controller.reorder);
router.post('/',                         requireFullAdmin, controller.create);
router.delete('/:id/salesperson-prices', requireFullAdmin, controller.clearSalespersonPrices);
router.put('/:id',                       requireFullAdmin, controller.update);
router.delete('/:id',                    requireFullAdmin, controller.remove);

module.exports = router;
