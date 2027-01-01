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

/** A salesman may not edit a locked entry, nor start one on a finalised date. */
async function assertSalesmanMayWrite(existing, dateStr, today) {
  // A past date with NO entry must be blocked too, or a salesman could post a new one straight into it.
  // An admin opening a date (openForEntry) creates the entry first, so a missing one was never opened.
  if (existing) {
    if (isEffectivelyLocked(existing, today)) {
      throw new AppError('This stock entry is locked. Contact your admin to unlock it.', 403);
    }
  } else if (await isDayFinalizedForDispatcher(dateStr, today)) {
    // Past dates count as finalised; today does once the dispatcher finalises it.
    throw new AppError('This date is locked. Contact your admin to unlock it.', 403);
  }
}

const itemRow = (item) => ({
  productId: item.productId,
  quantity: item.quantity,
  unitPrice: item.unitPrice,
  totalAmount: money.multiply(item.quantity, item.unitPrice),
});

/** Saves the entry and its items and recalculates the ledger, all in one transaction. */
function saveDispatch({ existing, salespersonId, dispatchDate, totalAmount, data }) {
  return prisma.$transaction(
    async (tx) => {
      let saved;
      if (existing) {
        await tx.stockDispatchItem.deleteMany({ where: { dispatchId: existing.id } });
        await tx.stockDispatch.update({
          where: { id: existing.id },
          data: { totalAmount, notes: data.notes ?? null, isSubmitted: false },
        });
        await tx.stockDispatchItem.createMany({
          data: data.items.map((item) => ({ dispatchId: existing.id, ...itemRow(item) })),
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
            items: { create: data.items.map(itemRow) },
          },
          include: { items: true },
        });
      }
      // Cascade inside the same transaction so concurrent edits can't interleave dispatch writes
      // with balance reads.
      await recalculateSalespersonBalance(salespersonId, data.dispatchDate, tx);
      return saved;
    },
    { isolationLevel: 'Serializable' }
  );
}

/**
 * Empties an entry. An admin-unlocked one keeps its row: deleting it would lose the unlock, and a past date
 * with no entry defaults back to locked.
 */
async function clearDispatch(req, existing, salespersonId, data) {
  const keepRow = existing.isAdminUnlocked;
  await prisma.$transaction(
    async (tx) => {
      if (keepRow) {
        await tx.stockDispatchItem.deleteMany({ where: { dispatchId: existing.id } });
        await tx.stockDispatch.update({
          where: { id: existing.id },
          data: { totalAmount: 0, notes: data.notes ?? null },
        });
      } else {
        await tx.stockDispatch.delete({ where: { id: existing.id } });
      }
      await recalculateSalespersonBalance(salespersonId, data.dispatchDate, tx);
    },
    { isolationLevel: 'Serializable' }
  );
  logger.info(keepRow ? 'Stock entry cleared (kept unlocked)' : 'Stock entry cleared', {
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
}

/** A salesman always writes their own entry; an admin names whose it is. */
function targetSalesperson(req, data) {
  if (req.user.role === 'salesman') return req.user.salespersonId;
  if (!data.salespersonId) throw new AppError('salespersonId is required', 400);
  return data.salespersonId;
}

const createOrUpdate = asyncHandler(async (req, res) => {
  const data = validate(schemas.createDispatch, req, res);
  if (!data) return;

  // Dispatcher is a viewer/finalizer — they never create or edit stock entries.
  // Salesman enter their own; admin enters on behalf of a salesman.
  if (req.user.role === 'dispatcher')
    throw new AppError('Dispatchers cannot modify stock entries.', 403);
  refuseAccountant(req);

  const salespersonId = targetSalesperson(req, data);

  const dispatchDate = new Date(data.dispatchDate);
  const today = getIndiaDateStr();

  const existing = await prisma.stockDispatch.findUnique({
    where: { salespersonId_dispatchDate: { salespersonId, dispatchDate } },
  });

  // Checked BEFORE price resolution or any write, so a refused request does no extra work.
  if (req.user.role === 'salesman') {
    await assertSalesmanMayWrite(existing, data.dispatchDate, today);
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

    await clearDispatch(req, existing, salespersonId, data);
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

  const dispatch = await saveDispatch({
    existing,
    salespersonId,
    dispatchDate,
    totalAmount,
    data,
  });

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
