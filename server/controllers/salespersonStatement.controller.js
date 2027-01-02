'use strict';

const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const { buildSalespersonStatement } = require('../services/salespersonStatement');
const { parseDate } = require('../utils/validate');

/**
 * GET /api/v1/salesperson-statement/me?from=YYYY-MM-DD&to=YYYY-MM-DD
 *
 * Self-service statement: an authenticated salesman sees only their own
 * account statement (balance rows + dispatch items + payments).
 * Admin users are blocked — they must use /reports/salesperson-statement.
 */
const myStatement = asyncHandler(async (req, res) => {
  if (req.user.role !== 'salesman') {
    throw new AppError('This endpoint is for salespeople only', 403);
  }

  const spId = req.user.salespersonId;
  if (!spId) throw new AppError('Salesperson account not linked to this user', 400);

  const { from, to } = req.query;
  if (!from || !to) throw new AppError('from and to query params are required', 400);

  const fromDate = parseDate(from, 'from');
  const toDate = parseDate(to, 'to');

  res.json({ success: true, data: await buildSalespersonStatement(spId, fromDate, toDate) });
});

module.exports = { myStatement };
