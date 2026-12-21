const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const { recalculateSalespersonBalance } = require('../services/balanceService');
const { cascadeAroundDateChange, validateBulkEntities } = require('../services/paymentLedger');
const { getActingUsername } = require('../utils/actor');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const logger = require('../config/logger');
const { notifySlack, SLACK_EVENTS } = require('../utils/slack');
const { assertAdmin, assertFullAdmin, assertAccountantToday } = require('../utils/authz');

// Admin only — records payment received from salesperson
const create = asyncHandler(async (req, res) => {
  assertAdmin(req);

  const data = validate(schemas.createSalespersonPayment, req, res);
  if (!data) return;
  assertAccountantToday(req, data.paymentDate, 'collections');

  const payment = await prisma.$transaction(async (tx) => {
    const created = await tx.salespersonPayment.create({
      data: { ...data, paymentDate: new Date(data.paymentDate) },
    });
    await recalculateSalespersonBalance(data.salespersonId, data.paymentDate, tx);
    return created;
  }, { isolationLevel: 'Serializable' });
  logger.info('Salesperson payment created', { id: payment.id, salespersonId: data.salespersonId, amount: data.amount, date: data.paymentDate });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_RECORDED, {
    salespersonId: data.salespersonId,
    date:          data.paymentDate,
    amount:        data.amount,
    paymentMode:   data.paymentMode,
    reference:     data.reference,
  });
  res.status(201).json({ success: true, data: payment });
});

// Admin (or superadmin) — bulk "top-up": loads each salesman's pre-existing
// dues so they carry forward as opening balance. A top-up ADDS to what the
// salesman owes (unlike a normal payment, which reduces it) — see
// balanceService. Unlike the dairy/deposit top-ups and ledger reset (which
// stay superadmin-only), a plain admin can run this one.
const bulkTopUp = asyncHandler(async (req, res) => {
  // Rewrites what salespeople owe — admin/superadmin only, never the accountant.
  // Repeated from the route guard so it survives being remounted.
  assertFullAdmin(req);

  const data = validate(schemas.bulkSalespersonTopUp, req, res);
  if (!data) return;

  const ids = data.entries.map(e => e.salespersonId);
  const found = await validateBulkEntities({
    ids,
    findMany: (args) => prisma.salesperson.findMany(args),
    label: 'salesperson',
  });

  // Stamped on every row so the salesman can see who loaded the amount.
  const createdBy = await getActingUsername(req);

  const created = await prisma.$transaction(async (tx) => {
    const rows = [];
    for (const entry of data.entries) {
      rows.push(await tx.salespersonPayment.create({
        data: {
          salespersonId: entry.salespersonId,
          paymentDate:   new Date(data.paymentDate),
          amount:        entry.amount,
          paymentMode:   'Top-up',
          notes:         data.notes ?? null,
          isTopUp:       true,
          createdBy,
        },
      }));
      await recalculateSalespersonBalance(entry.salespersonId, data.paymentDate, tx);
    }
    return rows;
  }, { isolationLevel: 'Serializable' });

  const total = data.entries.reduce((s, e) => s + e.amount, 0);
  logger.info('Salesperson bulk top-up recorded', {
    count: created.length, total, date: data.paymentDate, createdBy,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_TOPUP_RECORDED, {
    date:              data.paymentDate,
    count:             created.length,
    total,
    createdBy,
    notes:             data.notes,
    salespersonNames:  found.map(s => s.name),
  });

  res.status(201).json({
    success: true,
    data: { count: created.length, total, createdBy, payments: created },
  });
});

// Salesman sees only their own payments; admin sees all; dispatcher blocked
const getAll = asyncHandler(async (req, res) => {
  if (req.user.role === 'dispatcher') throw new AppError('Access denied.', 403);

  const { salespersonId, from, to } = req.query;
  const where = {};

  if (req.user.role === 'salesman') {
    where.salespersonId = req.user.salespersonId;
  } else if (salespersonId) {
    where.salespersonId = parseId(salespersonId, 'Salesperson ID');
  }

  if (from || to) {
    where.paymentDate = {};
    if (from) where.paymentDate.gte = new Date(from);
    if (to)   where.paymentDate.lte = new Date(to);
  }

  const include = { salesperson: { select: { id: true, name: true } } };
  const orderBy = { paymentDate: 'desc' };

  // Opt-in pagination: engages only when ?page/?limit is supplied.
  const paging = getPaginationParams(req.query);
  if (paging) {
    const [items, total] = await Promise.all([
      prisma.salespersonPayment.findMany({ where, include, orderBy, skip: paging.skip, take: paging.limit }),
      prisma.salespersonPayment.count({ where }),
    ]);
    return res.json({ success: true, data: { items, pagination: buildPaginationMeta(total, paging.page, paging.limit) } });
  }

  const payments = await prisma.salespersonPayment.findMany({ where, include, orderBy });
  res.json({ success: true, data: payments });
});

// Admin/superadmin only — the accountant can record payments but not change them.
const update = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const id = parseId(req.params.id, 'Payment ID');
  const data = validate(schemas.updateSalespersonPayment, req, res);
  if (!data) return;

  const existing = await prisma.salespersonPayment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Payment not found', 404);

  const oldDate = existing.paymentDate.toISOString().slice(0, 10);
  const newDate = data.paymentDate;
  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.salespersonPayment.update({
      where: { id },
      data: { ...data, paymentDate: new Date(data.paymentDate) },
    });
    await cascadeAroundDateChange(recalculateSalespersonBalance, existing.salespersonId, oldDate, newDate, tx);
    return u;
  }, { isolationLevel: 'Serializable' });
  logger.info('Salesperson payment updated', { id, salespersonId: existing.salespersonId, amount: data.amount, date: newDate });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_UPDATED, {
    salespersonId: existing.salespersonId,
    date:          newDate,
    amount:        data.amount,
    paymentMode:   data.paymentMode,
    reference:     data.reference,
  });
  res.json({ success: true, data: updated });
});

// Admin/superadmin only — the accountant can record payments but not delete them.
const remove = asyncHandler(async (req, res) => {
  assertFullAdmin(req);

  const id = parseId(req.params.id, 'Payment ID');
  const payment = await prisma.salespersonPayment.findUnique({ where: { id } });
  if (!payment) throw new AppError('Payment not found', 404);

  const dateStr = payment.paymentDate.toISOString().slice(0, 10);
  await prisma.$transaction(async (tx) => {
    await tx.salespersonPayment.delete({ where: { id } });
    await recalculateSalespersonBalance(payment.salespersonId, dateStr, tx);
  }, { isolationLevel: 'Serializable' });
  logger.info('Salesperson payment deleted', { id, salespersonId: payment.salespersonId, amount: Number(payment.amount), date: dateStr });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_DELETED, {
    salespersonId: payment.salespersonId,
    date:          dateStr,
    amount:        Number(payment.amount),
  });
  res.json({ success: true, data: { message: 'Payment deleted' } });
});

module.exports = { create, bulkTopUp, getAll, update, remove };
