'use strict';

const asyncHandler = require('../../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../../utils/validate');
const AppError = require('../../utils/AppError');
const prisma = require('../../lib/prisma');
const { recalculateSalespersonBalance } = require('../../services/balanceService');
const { getIndiaDateStr } = require('../../utils/dateUtils');
const logger = require('../../config/logger');
const { isDayFinalizedForDispatcher } = require('../../services/dispatchDayFinalization');
const { audit } = require('../../utils/audit');
const { salesmanPriceMismatches, flagPrices } = require('../../utils/riskAlerts');
const { isEffectivelyLocked, resolveSalespersonItemPricing } = require('./_shared');
const money = require('../../utils/money');

// ACCEPTED RISK (deliberate, not a TODO): dispatch quantities are not checked against received stock. The dairy
// owner decided this on 2026-08-16 (docs/11-architecture-decisions.md, ADR-009).

// The accountant only locks and unlocks entries; the quantities are the salesman's.
function refuseAccountant(req) {
  if (req.user.role === 'accountant')
    throw new AppError('Accountants cannot add, change or delete stock entries.', 403);
}

const createOrUpdate = asyncHandler(async (req, res) => {
  const data = validate(schemas.createDispatch, req, res);
  if (!data) return;

  // Dispatcher is a viewer/finalizer — they never create or edit stock entries.
  // Salesman enter their own; admin enters on behalf of a salesman.
  if (req.user.role === 'dispatcher')
    throw new AppError('Dispatchers cannot modify stock entries.', 403);
  refuseAccountant(req);

  let salespersonId;
  if (req.user.role === 'salesman') {
    salespersonId = req.user.salespersonId;
  } else {
    if (!data.salespersonId) throw new AppError('salespersonId is required', 400);
    salespersonId = data.salespersonId;
  }

  const dispatchDate = new Date(data.dispatchDate);
  const today = getIndiaDateStr();

  const existing = await prisma.stockDispatch.findUnique({
    where: { salespersonId_dispatchDate: { salespersonId, dispatchDate } },
  });

  // Block salesman from editing a locked dispatch — checked BEFORE price
  // resolution / any write, so an unauthorized request fails fast without
  // doing extra work. A record already existing is checked via
  // isEffectivelyLocked as before — but a past date with NO record yet must
  // be blocked too, otherwise a salesman could POST a brand new dispatch
  // straight into a date they never touched, bypassing the lock entirely
  // (the UI hides this, but nothing stopped a direct API call). Admin
  // explicitly opening a date for entry (openForEntry) always creates the
  // row first, so existing is only null here for dates admin never opened —
  // safe to treat as locked.
  if (req.user.role === 'salesman') {
    if (existing) {
      if (isEffectivelyLocked(existing, today)) {
        throw new AppError('This stock entry is locked. Contact your admin to unlock it.', 403);
      }
    } else if (await isDayFinalizedForDispatcher(data.dispatchDate, today)) {
      // Past dates count as finalised; today does once the dispatcher finalises it.
      throw new AppError('This date is locked. Contact your admin to unlock it.', 403);
    }
  }

  // A salesman's own request body must never dictate their billed price —
  // overwrite whatever unitPrice was submitted with the server-resolved one.
  if (req.user.role === 'salesman' && data.items.length > 0) {
    data.items = await resolveSalespersonItemPricing(salespersonId, data.items, dispatchDate);
  }

  const totalAmount = money.sumBy(data.items, (item) =>
    money.multiply(item.quantity, item.unitPrice)
  );

  // Empty items → clear the existing dispatch. No-op if nothing exists.
  if (data.items.length === 0) {
    if (!existing) {
      return res.json({ success: true, data: { message: 'Nothing to save' } });
    }

    // An admin-unlocked entry must stay unlocked even when cleared to zero —
    // deleting the row would lose isAdminUnlocked along with it, and a past
    // date with no dispatch row at all defaults back to locked, silently
    // undoing the admin's unlock. Zero it out in place instead.
    if (existing.isAdminUnlocked) {
      await prisma.$transaction(
        async (tx) => {
          await tx.stockDispatchItem.deleteMany({ where: { dispatchId: existing.id } });
          await tx.stockDispatch.update({
            where: { id: existing.id },
            data: { totalAmount: 0, notes: data.notes ?? null },
          });
          await recalculateSalespersonBalance(salespersonId, data.dispatchDate, tx);
        },
        { isolationLevel: 'Serializable' }
      );
      logger.info('Stock entry cleared (kept unlocked)', {
        id: existing.id,
        salespersonId,
        date: data.dispatchDate,
      });
      void audit(req, 'dispatch.cleared', {
        salespersonId,
        businessDate: data.dispatchDate,
        oldAmount: Number(existing.totalAmount),
        newAmount: 0,
      });
      return res.json({ success: true, data: { message: 'Stock entry cleared' } });
    }

    await prisma.$transaction(
      async (tx) => {
        await tx.stockDispatch.delete({ where: { id: existing.id } });
        await recalculateSalespersonBalance(salespersonId, data.dispatchDate, tx);
      },
      { isolationLevel: 'Serializable' }
    );
    logger.info('Stock entry cleared', { id: existing.id, salespersonId, date: data.dispatchDate });
    void audit(req, 'dispatch.cleared', {
      salespersonId,
      businessDate: data.dispatchDate,
      oldAmount: Number(existing.totalAmount),
      newAmount: 0,
    });
    return res.json({ success: true, data: { message: 'Stock entry cleared' } });
  }

  // Read before the items are replaced: a price kept from the saved entry is not a change.
  const keptPrices =
    existing && req.user.role !== 'salesman'
      ? await prisma.stockDispatchItem.findMany({
          where: { dispatchId: existing.id },
          select: { productId: true, unitPrice: true },
        })
      : [];

  const dispatch = await prisma.$transaction(
    async (tx) => {
      let saved;
      if (existing) {
        await tx.stockDispatchItem.deleteMany({ where: { dispatchId: existing.id } });
        await tx.stockDispatch.update({
          where: { id: existing.id },
          data: { totalAmount, notes: data.notes ?? null, isSubmitted: false },
        });
        await tx.stockDispatchItem.createMany({
          data: data.items.map((item) => ({
            dispatchId: existing.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalAmount: money.multiply(item.quantity, item.unitPrice),
          })),
        });
        saved = await tx.stockDispatch.findUnique({
          where: { id: existing.id },
          include: { items: true },
        });
      } else {
        saved = await tx.stockDispatch.create({
          data: {
            salespersonId,
            dispatchDate,
            totalAmount,
            notes: data.notes ?? null,
            items: {
              create: data.items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalAmount: money.multiply(item.quantity, item.unitPrice),
              })),
            },
          },
          include: { items: true },
        });
      }
      // Cascade balance recalculation inside the same transaction so concurrent
      // edits can't interleave dispatch writes with balance reads.
      await recalculateSalespersonBalance(salespersonId, data.dispatchDate, tx);
      return saved;
    },
    { isolationLevel: 'Serializable' }
  );

  logger.info('Stock entry saved', {
    id: dispatch.id,
    salespersonId,
    date: data.dispatchDate,
    total: totalAmount,
    action: existing ? 'update' : 'create',
  });
  void audit(req, 'dispatch.saved', {
    salespersonId,
    businessDate: data.dispatchDate,
    itemCount: data.items.length,
    oldAmount: existing ? Number(existing.totalAmount) : undefined,
    newAmount: totalAmount,
  });
  if (req.user.role !== 'salesman') {
    void flagPrices(req, {
      title: "Stock saved at a price other than the salesman's price",
      salespersonId,
      date: data.dispatchDate,
      find: () => salesmanPriceMismatches(salespersonId, data.items, data.dispatchDate, keptPrices),
    });
  }
  res.status(existing ? 200 : 201).json({
    success: true,
    data: { ...dispatch, totalAmount: Number(dispatch.totalAmount), isLocked: false },
  });
});

const remove = asyncHandler(async (req, res) => {
  refuseAccountant(req);
  // Dispatcher has no delete capability — they may only lock/unlock entries
  // or finalize the day. Deletion is an admin-tier action.
  if (req.user.role === 'dispatcher')
    throw new AppError('Dispatchers cannot delete stock entries.', 403);

  const id = parseId(req.params.id, 'Dispatch ID');
  const dispatch = await prisma.stockDispatch.findUnique({ where: { id } });
  if (!dispatch) throw new AppError('Stock entry not found', 404);

  if (req.user.role === 'salesman' && dispatch.salespersonId !== req.user.salespersonId) {
    throw new AppError('Access denied', 403);
  }

  const today = getIndiaDateStr();
  if (req.user.role === 'salesman' && isEffectivelyLocked(dispatch, today)) {
    throw new AppError('This stock entry is locked. Contact admin to unlock.', 403);
  }

  const dateStr = dispatch.dispatchDate.toISOString().slice(0, 10);
  await prisma.$transaction(
    async (tx) => {
      await tx.stockDispatch.delete({ where: { id } });
      await recalculateSalespersonBalance(dispatch.salespersonId, dateStr, tx);
    },
    { isolationLevel: 'Serializable' }
  );
  logger.info('Stock entry deleted', { id, salespersonId: dispatch.salespersonId, date: dateStr });
  void audit(req, 'dispatch.deleted', {
    salespersonId: dispatch.salespersonId,
    businessDate: dateStr,
    oldAmount: Number(dispatch.totalAmount),
  });
  res.json({ success: true, data: { message: 'Stock entry deleted' } });
});

module.exports = { createOrUpdate, remove };
