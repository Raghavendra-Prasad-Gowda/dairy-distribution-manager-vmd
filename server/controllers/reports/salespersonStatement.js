'use strict';

const asyncHandler = require('../../middleware/asyncHandler');
const { parseId, parseDate } = require('../../utils/validate');
const AppError = require('../../utils/AppError');
const { buildSalespersonStatement } = require('../../services/salespersonStatement');
const { assertAdmin } = require('./_shared');

const salespersonStatement = asyncHandler(async (req, res) => {
  assertAdmin(req);
  const { salespersonId, from, to } = req.query;
  if (!salespersonId || !from || !to)
    throw new AppError('salespersonId, from, and to are required', 400);

  const spId = parseId(salespersonId, 'Salesperson ID');
  const fromDate = parseDate(from, 'from');
  const toDate = parseDate(to, 'to');

  res.json({ success: true, data: await buildSalespersonStatement(spId, fromDate, toDate) });
});

module.exports = { salespersonStatement };
