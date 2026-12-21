const express = require('express');
const controller = require('../controllers/salespersonPayments.controller');
const { requireAdmin, requireFullAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/',            requireAdmin, controller.create);
// Loading pre-existing dues rewrites what salespeople owe — any admin can do
// this for salesmen (unlike the dairy/deposit top-ups and ledger reset,
// which stay superadmin-only).
router.post('/bulk-topup',  requireAdmin, controller.bulkTopUp);
router.get('/',             controller.getAll);
// Editing/deleting a collection rewrites the ledger — admin/superadmin only, not the accountant.
router.put('/:id',    requireFullAdmin, controller.update);
router.delete('/:id', requireFullAdmin, controller.remove);

module.exports = router;
