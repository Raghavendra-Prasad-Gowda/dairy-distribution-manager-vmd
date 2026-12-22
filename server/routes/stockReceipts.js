const express = require('express');
const controller = require('../controllers/stockReceipts.controller');
const { requireAdmin, requireFullAdmin, requireAdminOrDispatcher } = require('../middleware/auth');

const router = express.Router();

router.get('/availability', requireAdminOrDispatcher, controller.getAvailability);
router.get('/',             requireAdmin,             controller.getAll);
router.get('/lock',         requireAdmin,             controller.getLock);
router.put('/lock',         requireFullAdmin,         controller.setLock);
router.post('/submit',      requireAdmin,             controller.submit);
router.post('/bulk',        requireAdmin,             controller.bulkCreate);

module.exports = router;
