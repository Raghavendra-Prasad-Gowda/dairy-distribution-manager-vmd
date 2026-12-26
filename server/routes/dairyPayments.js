const express = require('express');
const controller = require('../controllers/dairyPayments.controller');
const { requireSuperAdmin, requireFullAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/',    controller.create);
// Loading pre-existing dues rewrites brand balances — superadmin only.
router.post('/bulk-topup', requireSuperAdmin, controller.bulkTopUp);
router.get('/',     controller.getAll);
router.get('/lock', controller.getLock);
router.put('/lock', requireFullAdmin, controller.setLock);
// The controller limits the accountant to their own payments on unlocked dates.
router.put('/:id',  controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
