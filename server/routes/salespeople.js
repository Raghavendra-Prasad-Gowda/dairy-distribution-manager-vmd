const express = require('express');
const controller = require('../controllers/salespeople.controller');
const { requireFullAdmin, requireSuperAdmin } = require('../middleware/auth');

const router = express.Router();

// Irreversible wipe of one or more salespeople's financial ledgers — superadmin
// only. Declared before the '/:id' routes so 'reset-ledger' can never be read
// as an id if a POST /:id is ever added below.
router.post('/reset-ledger', requireSuperAdmin, controller.resetLedger);

router.get('/',          controller.getAll);
router.get('/:id',       controller.getById);
// Writes manage salesman logins (create, password reset, delete) — admin/superadmin only, not the accountant.
router.put('/reorder',   requireFullAdmin, controller.reorder);
router.post('/',         requireFullAdmin, controller.create);
router.put('/:id',       requireFullAdmin, controller.update);
router.delete('/:id',    requireFullAdmin, controller.remove);

module.exports = router;
