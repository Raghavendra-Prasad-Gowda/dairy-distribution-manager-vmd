const express = require('express');
const controller = require('../controllers/stockReceipts.controller');
const { requireAdmin, requireFullAdmin, requireAdminOrDispatcher } = require('../middleware/auth');

const router = express.Router();

router.get('/availability', requireAdminOrDispatcher, controller.getAvailability);
router.get('/',             requireAdmin,             controller.getAll);
router.get('/unlock',       requireAdmin,             controller.getUnlock);
router.put('/unlock',       requireFullAdmin,         controller.setUnlock);
router.post('/bulk',        requireAdmin,             controller.bulkCreate);

module.exports = router;
