const express = require('express');
const controller = require('../controllers/dairyPayments.controller');
const { requireSuperAdmin, requireFullAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/',    controller.create);
// Loading pre-existing dues rewrites brand balances — superadmin only.
router.post('/bulk-topup', requireSuperAdmin, controller.bulkTopUp);
router.get('/',     controller.getAll);
// Editing/deleting a payment rewrites the ledger — admin/superadmin only, not the accountant.
router.put('/:id',    requireFullAdmin, controller.update);
router.delete('/:id', requireFullAdmin, controller.remove);

module.exports = router;
