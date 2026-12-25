const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const AppError = require('../utils/AppError');
const prisma = require('../lib/prisma');
const { recalculateDairyBalance } = require('../services/balanceService');
const { cascadeAroundDateChange, validateBulkEntities } = require('../services/paymentLedger');
const { getActingUsername } = require('../utils/actor');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const { isPaymentDateLocked, writePaymentLock } = require('../services/dairyPaymentLock');
const { getIndiaDateStr } = require('../utils/dateUtils');
const logger = require('../config/logger');
const { notifySlack, SLACK_EVENTS } = require('../utils/slack');
const { assertRole, assertFullAdmin } = require('../utils/authz');

const dateOf = (payment) => payment.paymentDate.toISOString().slice(0, 10);

/** The accountant may record, or move a payment to, a date only while that brand + date is unlocked for them. */
async function assertAccountantDateOpen(db, req, brandId, date) {
  if (req.user.role !== 'accountant') return;
  if (await isPaymentDateLocked(db, brandId, date)) {
    throw new AppError('Payments for this brand and date are locked. Ask an admin to unlock it.', 403);
  }
}

/**
 * The accountant may edit or delete only a payment they recorded themselves, while that brand + date is unlocked
 * for them. Admin and superadmin are not restricted.
 */
async function assertAccountantMayChange(db, req, payment, username) {
  if (req.user.role !== 'accountant') return;
  if (!payment.createdBy || payment.createdBy !== username) {
    throw new AppError('Accountants can change only payments they recorded. Ask an admin.', 403);
  }
  await assertAccountantDateOpen(db, req, payment.brandId, dateOf(payment));
}

/** The accountant's username (null for other roles, or if the account is gone), for the ownership check. */
const accountantUsername = (req) => (req.user.role === 'accountant' ? getActingUsername(req, null) : null);

const create = asyncHandler(async (req, res) => {
  const data = validate(schemas.createDairyPayment, req, res);
  if (!data) return;

  const createdBy = await getActingUsername(req, null);

  const payment = await prisma.$transaction(async (tx) => {
    await assertAccountantDateOpen(tx, req, data.brandId, data.paymentDate);
    const created = await tx.dairyPayment.create({
      data: { ...data, paymentDate: new Date(data.paymentDate), createdBy },
    });
    await recalculateDairyBalance(data.brandId, data.paymentDate, tx);
    return created;
  }, { isolationLevel: 'Serializable' });
  logger.info('Dairy payment created', { id: payment.id, brandId: data.brandId, amount: data.amount, date: data.paymentDate });
  void notifySlack(SLACK_EVENTS.DAIRY_PAYMENT_RECORDED, {
    brandId:     data.brandId,
    date:        data.paymentDate,
    amount:      data.amount,
    paymentMode: data.paymentMode,
    reference:   data.reference,
  });
  res.status(201).json({ success: true, data: payment });
});

// Superadmin only — bulk "top-up": loads dues already owed to each brand so
// they carry forward as that brand's opening balance. A top-up ADDS to what
// the dairy owes (unlike a payment, which reduces it) — see balanceService.
const bulkTopUp = asyncHandler(async (req, res) => {
  assertRole(req, 'superadmin');

  const data = validate(schemas.bulkDairyTopUp, req, res);
  if (!data) return;

  const ids = data.entries.map(e => e.brandId);
  const found = await validateBulkEntities({
    ids,
    findMany: (args) => prisma.brand.findMany(args),
    label: 'brand',
  });

  const createdBy = await getActingUsername(req);

  const created = await prisma.$transaction(async (tx) => {
    const rows = [];
    for (const entry of data.entries) {
      rows.push(await tx.dairyPayment.create({
        data: {
          brandId:     entry.brandId,
          paymentDate: new Date(data.paymentDate),
          amount:      entry.amount,
          paymentMode: 'Top-up',
          notes:       data.notes ?? null,
          isTopUp:     true,
          createdBy,
        },
      }));
      await recalculateDairyBalance(entry.brandId, data.paymentDate, tx);
    }
    return rows;
  }, { isolationLevel: 'Serializable' });

  const total = data.entries.reduce((s, e) => s + e.amount, 0);
  logger.info('Dairy bulk top-up recorded', {
    count: created.length, total, date: data.paymentDate, createdBy,
  });
  void notifySlack(SLACK_EVENTS.DAIRY_TOPUP_RECORDED, {
    date:        data.paymentDate,
    count:       created.length,
    total,
    createdBy,
    notes:       data.notes,
    brandNames:  found.map(b => b.name),
  });

  res.status(201).json({
    success: true,
    data: { count: created.length, total, createdBy, payments: created },
  });
});

/** For the accountant, flags each payment they may still edit or delete (`canModify`). */
async function withCanModify(req, payments) {
  if (req.user.role !== 'accountant') return payments;
  const username = await accountantUsername(req);
  const locks = new Map();
  return Promise.all(payments.map(async (p) => {
    if (!p.createdBy || p.createdBy !== username) return { ...p, canModify: false };
    const key = `${p.brandId}|${dateOf(p)}`;
    if (!locks.has(key)) locks.set(key, isPaymentDateLocked(prisma, p.brandId, dateOf(p)));
    return { ...p, canModify: !(await locks.get(key)) };
  }));
}

const getAll = asyncHandler(async (req, res) => {
  const { brandId, from, to } = req.query;
  const where = {};
  if (brandId) where.brandId = parseId(brandId, 'Brand ID');
  if (from || to) {
    where.paymentDate = {};
    if (from) where.paymentDate.gte = new Date(from);
    if (to)   where.paymentDate.lte = new Date(to);
  }
  const include = { brand: { select: { id: true, name: true } } };
  const orderBy = { paymentDate: 'desc' };

  // Opt-in pagination: engages only when ?page/?limit is supplied, so existing
  // callers keep the flat-array response unchanged.
  const paging = getPaginationParams(req.query);
  if (paging) {
    const [items, total] = await Promise.all([
      prisma.dairyPayment.findMany({ where, include, orderBy, skip: paging.skip, take: paging.limit }),
      prisma.dairyPayment.count({ where }),
    ]);
    return res.json({ success: true, data: { items: await withCanModify(req, items), pagination: buildPaginationMeta(total, paging.page, paging.limit) } });
  }

  const payments = await prisma.dairyPayment.findMany({ where, include, orderBy });
  res.json({ success: true, data: await withCanModify(req, payments) });
});

const getLock = asyncHandler(async (req, res) => {
  const { date, brandId } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new AppError('date query param (YYYY-MM-DD) is required', 400);

  const locked = await isPaymentDateLocked(prisma, parseId(brandId, 'Brand ID'), date);
  res.json({ success: true, data: { locked } });
});

// Admin/superadmin lock or unlock one brand + date of payments for the accountant.
const setLock = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.setDairyPaymentLock, req, res);
  if (!data) return;
  if (data.date > getIndiaDateStr()) throw new AppError('Future dates cannot be locked or unlocked', 400);

  const by = await getActingUsername(req);
  await writePaymentLock(prisma, data.brandId, data.date, data.locked, by);

  void notifySlack(SLACK_EVENTS.DAIRY_PAYMENT_LOCK_CHANGED, {
    brandId: data.brandId, date: data.date, locked: data.locked, by,
  });
  res.json({ success: true, data: { locked: data.locked } });
});

// The accountant is limited to their own payments on unlocked dates, and can move one only to an unlocked date.
const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'Payment ID');
  const data = validate(schemas.updateDairyPayment, req, res);
  if (!data) return;

  const existing = await prisma.dairyPayment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Payment not found', 404);

  const oldDate = dateOf(existing);
  const newDate = data.paymentDate;
  const username = await accountantUsername(req);
  const updated = await prisma.$transaction(async (tx) => {
    // Checked inside the transaction so a concurrent lock can't be slipped past.
    await assertAccountantMayChange(tx, req, existing, username);
    if (newDate !== oldDate) await assertAccountantDateOpen(tx, req, existing.brandId, newDate);
    const u = await tx.dairyPayment.update({
      where: { id },
      data: { ...data, paymentDate: new Date(data.paymentDate) },
    });
    // Cascade the older date first; if the date changed, the new date too.
    await cascadeAroundDateChange(recalculateDairyBalance, existing.brandId, oldDate, newDate, tx);
    return u;
  }, { isolationLevel: 'Serializable' });
  logger.info('Dairy payment updated', { id, brandId: existing.brandId, amount: data.amount, date: newDate });
  void notifySlack(SLACK_EVENTS.DAIRY_PAYMENT_UPDATED, {
    brandId:     existing.brandId,
    date:        newDate,
    amount:      data.amount,
    paymentMode: data.paymentMode,
    reference:   data.reference,
  });
  res.json({ success: true, data: updated });
});

// The accountant is limited to their own payments on unlocked dates.
const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id, 'Payment ID');
  const payment = await prisma.dairyPayment.findUnique({ where: { id } });
  if (!payment) throw new AppError('Payment not found', 404);

  const dateStr = dateOf(payment);
  const username = await accountantUsername(req);
  await prisma.$transaction(async (tx) => {
    await assertAccountantMayChange(tx, req, payment, username);
    await tx.dairyPayment.delete({ where: { id } });
    await recalculateDairyBalance(payment.brandId, dateStr, tx);
  }, { isolationLevel: 'Serializable' });
  logger.info('Dairy payment deleted', { id, brandId: payment.brandId, amount: Number(payment.amount), date: dateStr });
  void notifySlack(SLACK_EVENTS.DAIRY_PAYMENT_DELETED, {
    brandId: payment.brandId,
    date:    dateStr,
    amount:  Number(payment.amount),
  });
  res.json({ success: true, data: { message: 'Payment deleted' } });
});

module.exports = { create, bulkTopUp, getAll, getLock, setLock, update, remove };
