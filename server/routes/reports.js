const express = require('express');
const controller = require('../controllers/reports.controller');
const { requireAdmin, requireFullAdmin, requireAdminOrDispatcher } = require('../middleware/auth');

const router = express.Router();

router.get('/dairy-statement',       requireFullAdmin, controller.dairyStatement);
router.get('/salesperson-statement', requireAdmin, controller.salespersonStatement);
router.get('/stock-summary',         requireFullAdmin, controller.stockSummary);
router.get('/outstanding',           requireAdmin, controller.outstanding);
router.get('/deposit-summary',       requireFullAdmin, controller.depositSummary);
router.get('/daily-dispatch',        requireAdminOrDispatcher, controller.dailyDispatch);
router.get('/profit-loss',           requireFullAdmin, controller.profitLoss); // not the accountant

module.exports = router;
