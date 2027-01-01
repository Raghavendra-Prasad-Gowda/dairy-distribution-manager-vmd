const express = require('express');
const controller = require('../controllers/stockReceipts.controller');
const { requireFullAdmin, requireAdminOrDispatcher } = require('../middleware/auth');

const { bulkWriteLimiter } = require('../middleware/rateLimits');

const router = express.Router();

// The accountant has no Dairy module for now; only the stock balance read below stays open to them.
router.get('/availability', requireAdminOrDispatcher, controller.getAvailability);
router.get('/', requireFullAdmin, controller.getAll);
router.get('/lock', requireFullAdmin, controller.getLock);
router.put('/lock', requireFullAdmin, controller.setLock);
router.post('/submit', requireFullAdmin, controller.submit);
router.post('/bulk', requireFullAdmin, bulkWriteLimiter, controller.bulkCreate);

module.exports = router;
