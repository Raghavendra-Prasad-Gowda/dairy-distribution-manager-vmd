const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const { recalculateSalespersonBalance } = require('../services/balanceService');
const { cascadeAroundDateChange, validateBulkEntities } = require('../services/paymentLedger');
const { getActingUsername } = require('../utils/actor');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const { collectionLock: lock, dateOf } = require('../services/paymentLock');
const { getIndiaDateStr } = require('../utils/dateUtils');
const logger = require('../config/logger');
const { notifySlack, SLACK_EVENTS } = require('../utils/slack');
const { audit } = require('../utils/audit');
const { assertAdmin, assertFullAdmin } = require('../utils/authz');

// Admin only — records payment received from salesperson
const create = asyncHandler(async (req, res) => {
  assertAdmin(req);

  const data = validate(schemas.createSalespersonPayment, req, res);
  if (!data) return;

  const createdBy = await getActingUsername(req, null);

  const payment = await prisma.$transaction(async (tx) => {
    await lock.assertDateOpen(tx, req, data.salespersonId, data.paymentDate);
    const created = await tx.salespersonPayment.create({
      data: { ...data, paymentDate: new Date(data.paymentDate), createdBy },
    });
    await recalculateSalespersonBalance(data.salespersonId, data.paymentDate, tx);
    return created;
  }, { isolationLevel: 'Serializable' });
  logger.info('Salesperson payment created', { id: payment.id, salespersonId: data.salespersonId, amount: data.amount, date: data.paymentDate });
  void audit(req, 'collection.created', {
    salespersonId: data.salespersonId, businessDate: data.paymentDate, newAmount: data.amount,
  });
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
  for (const entry of data.entries) {
    void audit(req, 'collection.toppedUp', {
      salespersonId: entry.salespersonId, businessDate: data.paymentDate, newAmount: entry.amount,
    });
  }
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
    return res.json({ success: true, data: { items: await lock.withCanModify(prisma, req, items), pagination: buildPaginationMeta(total, paging.page, paging.limit) } });
  }

  const payments = await prisma.salespersonPayment.findMany({ where, include, orderBy });
  res.json({ success: true, data: await lock.withCanModify(prisma, req, payments) });
});

const getLock = asyncHandler(async (req, res) => {
  assertAdmin(req);
  const { date, salespersonId } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new AppError('date query param (YYYY-MM-DD) is required', 400);

  const locked = await lock.isLocked(prisma, parseId(salespersonId, 'Salesperson ID'), date);
  res.json({ success: true, data: { locked } });
});

// Admin/superadmin lock or unlock one salesperson + date of collections for the accountant.
const setLock = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.setSalespersonPaymentLock, req, res);
  if (!data) return;
  if (data.date > getIndiaDateStr()) throw new AppError('Future dates cannot be locked or unlocked', 400);

  const by = await getActingUsername(req);
  await lock.write(prisma, data.salespersonId, data.date, data.locked, by);

  void audit(req, data.locked ? 'collection.locked' : 'collection.unlocked', {
    salespersonId: data.salespersonId, businessDate: data.date,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_LOCK_CHANGED, {
    salespersonId: data.salespersonId, date: data.date, locked: data.locked, by,
  });
  res.json({ success: true, data: { locked: data.locked } });
});

// Admin/superadmin lock or unlock one date of collections for every salesperson at once.
const setLockAll = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.setAllSalespersonPaymentLocks, req, res);
  if (!data) return;
  if (data.date > getIndiaDateStr()) throw new AppError('Future dates cannot be locked or unlocked', 400);

  const by = await getActingUsername(req);
  const count = await prisma.$transaction(async (tx) => {
    const salespeople = await tx.salesperson.findMany({ select: { id: true } });
    for (const { id } of salespeople) await lock.write(tx, id, data.date, data.locked, by);
    return salespeople.length;
  });

  void audit(req, data.locked ? 'collection.lockedAll' : 'collection.unlockedAll', { businessDate: data.date, count });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_LOCK_CHANGED, {
    all: true, count, date: data.date, locked: data.locked, by,
  });
  res.json({ success: true, data: { locked: data.locked, count } });
});

// The accountant is limited to their own payments on unlocked dates, and can move one only to an unlocked date.
const update = asyncHandler(async (req, res) => {
  assertAdmin(req);

  const id = parseId(req.params.id, 'Payment ID');
  const data = validate(schemas.updateSalespersonPayment, req, res);
  if (!data) return;

  const existing = await prisma.salespersonPayment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Payment not found', 404);

  const oldDate = dateOf(existing);
  const newDate = data.paymentDate;
  const username = await lock.accountantUsername(req);
  const updated = await prisma.$transaction(async (tx) => {
    // Checked inside the transaction so a concurrent lock can't be slipped past.
    await lock.assertMayChange(tx, req, existing, username);
    if (newDate !== oldDate) await lock.assertDateOpen(tx, req, existing.salespersonId, newDate);
    const u = await tx.salespersonPayment.update({
      where: { id },
      data: { ...data, paymentDate: new Date(data.paymentDate) },
    });
    await cascadeAroundDateChange(recalculateSalespersonBalance, existing.salespersonId, oldDate, newDate, tx);
    return u;
  }, { isolationLevel: 'Serializable' });
  logger.info('Salesperson payment updated', { id, salespersonId: existing.salespersonId, amount: data.amount, date: newDate });
  void audit(req, 'collection.updated', {
    salespersonId: existing.salespersonId,
    businessDate: newDate,
    previousDate: oldDate,
    oldAmount: Number(existing.amount),
    newAmount: data.amount,
    recordedBy: existing.createdBy,
    isTopUp: existing.isTopUp || undefined,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_UPDATED, {
    salespersonId: existing.salespersonId,
    date:          newDate,
    amount:        data.amount,
    paymentMode:   data.paymentMode,
    reference:     data.reference,
  });
  res.json({ success: true, data: updated });
});

// The accountant is limited to their own payments on unlocked dates.
const remove = asyncHandler(async (req, res) => {
  assertAdmin(req);

  const id = parseId(req.params.id, 'Payment ID');
  const payment = await prisma.salespersonPayment.findUnique({ where: { id } });
  if (!payment) throw new AppError('Payment not found', 404);

  const dateStr = dateOf(payment);
  const username = await lock.accountantUsername(req);
  await prisma.$transaction(async (tx) => {
    await lock.assertMayChange(tx, req, payment, username);
    await tx.salespersonPayment.delete({ where: { id } });
    await recalculateSalespersonBalance(payment.salespersonId, dateStr, tx);
  }, { isolationLevel: 'Serializable' });
  logger.info('Salesperson payment deleted', { id, salespersonId: payment.salespersonId, amount: Number(payment.amount), date: dateStr });
  void audit(req, 'collection.deleted', {
    salespersonId: payment.salespersonId,
    businessDate: dateStr,
    oldAmount: Number(payment.amount),
    recordedBy: payment.createdBy,
    isTopUp: payment.isTopUp || undefined,
  });
  void notifySlack(SLACK_EVENTS.SALESPERSON_PAYMENT_DELETED, {
    salespersonId: payment.salespersonId,
    date:          dateStr,
    amount:        Number(payment.amount),
  });
  res.json({ success: true, data: { message: 'Payment deleted' } });
});

module.exports = { create, bulkTopUp, getAll, getLock, setLock, setLockAll, update, remove };
