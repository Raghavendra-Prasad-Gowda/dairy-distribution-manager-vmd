const express = require('express');
const controller = require('../controllers/salespersonPayments.controller');
const { requireAdmin, requireFullAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/',            requireAdmin, controller.create);
// Loading pre-existing dues rewrites what salespeople owe — any admin can do
// this for salesmen (unlike the dairy/deposit top-ups and ledger reset,
// which stay superadmin-only).
router.post('/bulk-topup',  requireFullAdmin, controller.bulkTopUp);
router.get('/',             controller.getAll);
router.get('/lock',   requireAdmin, controller.getLock);
router.put('/lock',   requireFullAdmin, controller.setLock);
router.put('/lock-all', requireFullAdmin, controller.setLockAll);
// The controller limits the accountant to their own payments on unlocked dates.
router.put('/:id',    requireAdmin, controller.update);
router.delete('/:id', requireAdmin, controller.remove);

module.exports = router;
