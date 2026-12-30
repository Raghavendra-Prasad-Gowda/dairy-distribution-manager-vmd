const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const AppError = require('../utils/AppError');
const { assertRole, assertFullAdmin } = require('../utils/authz');
const { getActingUsername } = require('../utils/actor');
const prisma = require('../lib/prisma');
const { recalculateDairyBalance } = require('../services/balanceService');
const { notifySlack, SLACK_EVENTS } = require('../utils/slack');
const { audit } = require('../utils/audit');
const { getIndiaDayEnd, getIndiaDateStr, getIndiaTomorrowStr } = require('../utils/dateUtils');
const { isLockedForAccountant } = require('../services/accountantLock');
const { dairyPaymentLock } = require('../services/paymentLock');

const getAll = asyncHandler(async (req, res) => {
  const { date, brandId } = req.query;
  if (!date) throw new AppError('date query param is required', 400);

  const where = { receiptDate: new Date(date) };
  if (brandId) where.brandId = parseId(brandId, 'Brand ID');

  const receipts = await prisma.stockReceipt.findMany({
    where,
    include: {
      product: { select: { id: true, name: true, costPrice: true } },
      brand:   { select: { id: true, name: true } },
    },
    orderBy: [{ brandId: 'asc' }, { productId: 'asc' }],
  });
  res.json({ success: true, data: receipts });
});

const getAvailability = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date) throw new AppError('date query param is required', 400);

  const receiptDate = new Date(date);

  // Same rule as the date-aware GET /products: a product with stock received or dispatched on this date is
  // always listed (even if disabled since), otherwise its Received/Dispatched drop out of the balance;
  // an active product is listed only from the (IST) day it was created.
  const products = await prisma.product.findMany({
    where: {
      brand: { isActive: true },
      OR: [
        { isActive: true, createdAt: { lte: getIndiaDayEnd(date) } },
        { stockReceipts: { some: { receiptDate } } },
        { dispatchItems: { some: { dispatch: { dispatchDate: receiptDate } } } },
      ],
    },
    include: { brand: { select: { id: true, name: true } } },
    orderBy: [{ brandId: 'asc' }, { name: 'asc' }],
  });

  const [receipts, dispatched] = await Promise.all([
    prisma.stockReceipt.groupBy({
      by: ['productId'],
      where: { receiptDate },
      _sum: { quantity: true },
    }),
    prisma.stockDispatchItem.groupBy({
      by: ['productId'],
      where: { dispatch: { dispatchDate: receiptDate } },
      _sum: { quantity: true },
    }),
  ]);

  const receivedMap = Object.fromEntries(receipts.map(r => [r.productId, Number(r._sum.quantity ?? 0)]));
  const dispatchedMap = Object.fromEntries(dispatched.map(d => [d.productId, Number(d._sum.quantity ?? 0)]));

  const result = products.map((p) => ({
    productId:         p.id,
    productName:       p.name,
    brandId:           p.brandId,
    brandName:         p.brand.name,
    received:          receivedMap[p.id] ?? 0,
    dispatched:        dispatchedMap[p.id] ?? 0,
    available:         (receivedMap[p.id] ?? 0) - (dispatchedMap[p.id] ?? 0),
    costPrice:         Number(p.costPrice),
    unitsPerContainer: p.unitsPerContainer ?? null,
  }));

  res.json({ success: true, data: result });
});

const lockKey = (brandId, date) => ({ brandId, receiptDate: new Date(date) });

/** The accountant's stock receipt lock for one brand + date (see services/accountantLock.js). */
async function readLock(db, brandId, date) {
  const row = await db.stockReceiptLock.findUnique({ where: { brandId_receiptDate: lockKey(brandId, date) } });
  const locked = isLockedForAccountant(row, date);
  // reopened: an admin's unlock is still running, so it can be locked again.
  return { locked, submitted: Boolean(row?.isLocked), reopened: Boolean(row) && !locked };
}

async function writeLock(brandId, date, isLocked, changedBy, db = prisma) {
  const key = lockKey(brandId, date);
  await db.stockReceiptLock.upsert({
    where: { brandId_receiptDate: key },
    create: { ...key, isLocked, changedBy },
    update: { isLocked, changedBy, changedAt: new Date() },
  });
}

const getLock = asyncHandler(async (req, res) => {
  const { date, brandId } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new AppError('date query param (YYYY-MM-DD) is required', 400);

  res.json({ success: true, data: await readLock(prisma, parseId(brandId, 'Brand ID'), date) });
});

const setLock = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.setStockReceiptLock, req, res);
  if (!data) return;
  if (data.date > getIndiaTomorrowStr()) throw new AppError('Dates after tomorrow cannot be locked or unlocked', 400);

  const by = await getActingUsername(req);
  // Tomorrow is open by default. Unlocking it removes the row: an unlock row would expire at midnight and lock
  // the accountant out of that day just as it begins.
  if (!data.locked && data.date > getIndiaDateStr()) {
    await prisma.stockReceiptLock.deleteMany({ where: lockKey(data.brandId, data.date) });
  } else {
    await writeLock(data.brandId, data.date, data.locked, by);
  }

  void audit(req, data.locked ? 'stockReceipt.locked' : 'stockReceipt.unlocked', {
    brandId: data.brandId, businessDate: data.date,
  });
  void notifySlack(SLACK_EVENTS.STOCK_RECEIPT_LOCK_CHANGED, {
    brandId: data.brandId, date: data.date, locked: data.locked, by,
  });
  res.json({ success: true, data: { locked: data.locked } });
});

/**
 * The accountant's "Finalise & Submit" of today, tomorrow or an unlocked past date: locks this brand + date for
 * them until an admin unlocks it. The brand's dairy payments of the date are locked too, except for tomorrow,
 * whose payments have not been made yet.
 */
const submit = asyncHandler(async (req, res) => {
  assertRole(req, 'accountant');
  const data = validate(schemas.submitStockReceipt, req, res);
  if (!data) return;
  if (data.date > getIndiaTomorrowStr()) throw new AppError('Dates after tomorrow cannot be submitted', 400);
  if ((await readLock(prisma, data.brandId, data.date)).locked) {
    throw new AppError('This date is already locked. Ask an admin to unlock it.', 403);
  }
  const saved = await prisma.stockReceipt.findMany({
    where: lockKey(data.brandId, data.date), select: { id: true }, take: 1,
  });
  if (!saved.length) throw new AppError('Save stock for this date before submitting', 400);

  const by = await getActingUsername(req);
  await prisma.$transaction(async (tx) => {
    await writeLock(data.brandId, data.date, true, by, tx);
    if (data.date <= getIndiaDateStr()) await dairyPaymentLock.write(tx, data.brandId, data.date, true, by);
  });

  void audit(req, 'stockReceipt.submitted', { brandId: data.brandId, businessDate: data.date });
  void notifySlack(SLACK_EVENTS.STOCK_RECEIPT_LOCK_CHANGED, {
    brandId: data.brandId, date: data.date, locked: true, submitted: true, by,
  });
  res.json({ success: true, data: { locked: true } });
});

const bulkCreate = asyncHandler(async (req, res) => {
  const data = validate(schemas.bulkStockReceipt, req, res);
  if (!data) return;

  const receiptDate = new Date(data.date);
  const routeId = data.routeId ?? 0;
  const nonZeroItems = data.items.filter(item => item.quantity > 0);

  // Full replace + balance cascade in one serializable transaction so two
  // concurrent saves can't lose each other's items or race on balance writes.
  const replaced = await prisma.$transaction(async (tx) => {
    // Past days, and any day the accountant has submitted, stay locked to them until an admin unlocks it.
    if (req.user.role === 'accountant' && (await readLock(tx, data.brandId, data.date)).locked) {
      throw new AppError('Accountants can change only today and tomorrow, until submitted. Ask an admin to unlock this date.', 403);
    }
    const previous = await tx.stockReceipt.findMany({
      where: { brandId: data.brandId, receiptDate, routeId },
      select: { quantity: true, unitPrice: true },
    });
    await tx.stockReceipt.deleteMany({
      where: { brandId: data.brandId, receiptDate, routeId },
    });
    if (nonZeroItems.length) {
      await tx.stockReceipt.createMany({
        data: nonZeroItems.map(item => ({
          brandId:    data.brandId,
          productId:  item.productId,
          routeId,
          receiptDate,
          quantity:   item.quantity,
          unitPrice:  item.unitPrice,
        })),
      });
    }
    await recalculateDairyBalance(data.brandId, data.date, tx);
    return previous;
  }, { isolationLevel: 'Serializable' });

  const totalValue = nonZeroItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const totalUnits = nonZeroItems.reduce((s, i) => s + i.quantity, 0);

  const [routeRow, products, balance, brandRow] = await Promise.all([
    routeId !== 0
      ? prisma.route.findUnique({ where: { id: routeId }, select: { routeNumber: true } })
      : Promise.resolve(null),
    prisma.product.findMany({
      where: { id: { in: nonZeroItems.map(i => i.productId) } },
      select: { id: true, unitsPerContainer: true },
    }),
    prisma.dairyBalance.findUnique({
      where: { brandId_balanceDate: { brandId: data.brandId, balanceDate: receiptDate } },
      select: { openingBalance: true, stockValue: true, depositValue: true, amountPaid: true, closingBalance: true },
    }),
    prisma.brand.findUnique({
      where: { id: data.brandId },
      select: { depositEnabled: true },
    }),
  ]);
  const routeNumber = routeRow?.routeNumber ?? null;
  const upcMap = Object.fromEntries(products.map(p => [p.id, p.unitsPerContainer]));
  const totalCrates = nonZeroItems.reduce((s, i) => {
    const upc = upcMap[i.productId];
    return upc ? s + i.quantity / upc : s;
  }, 0);

  void audit(req, 'stockReceipt.saved', {
    brandId:      data.brandId,
    businessDate: data.date,
    routeNumber,
    itemCount:    nonZeroItems.length,
    oldAmount:    replaced.reduce((sum, row) => sum + Number(row.quantity) * Number(row.unitPrice), 0),
    newAmount:    totalValue,
  });
  void notifySlack(SLACK_EVENTS.STOCK_RECEIPT_SAVED, {
    brandId:        data.brandId,
    date:           data.date,
    routeNumber,
    savedCount:     nonZeroItems.length,
    totalUnits,
    totalCrates:    Math.round(totalCrates * 100) / 100,
    totalValue,
    depositEnabled: brandRow?.depositEnabled ?? false,
    openingBalance: Number(balance?.openingBalance ?? 0),
    stockValue:     Number(balance?.stockValue ?? 0),
    depositValue:   Number(balance?.depositValue ?? 0),
    amountPaid:     Number(balance?.amountPaid ?? 0),
    closingBalance: Number(balance?.closingBalance ?? 0),
  });

  res.json({ success: true, data: { saved: nonZeroItems.length } });
});

module.exports = { getAll, getAvailability, getLock, setLock, submit, bulkCreate };
