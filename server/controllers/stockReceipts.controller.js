const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas, isCalendarDate, parseDate } = require('../utils/validate');
const AppError = require('../utils/AppError');
const { assertRole, assertFullAdmin } = require('../utils/authz');
const { getActingUsername } = require('../utils/actor');
const prisma = require('../lib/prisma');
const { recalculateDairyBalance } = require('../services/balanceService');
const { audit } = require('../utils/audit');
const { priceMismatches, flagPrices } = require('../utils/riskAlerts');
const { getIndiaDayEnd, getIndiaDateStr, getIndiaTomorrowStr } = require('../utils/dateUtils');
const { isLockedForAccountant } = require('../services/accountantLock');
const { dairyPaymentLock } = require('../services/paymentLock');
const money = require('../utils/money');

const getAll = asyncHandler(async (req, res) => {
  const { date, brandId } = req.query;
  if (!date) throw new AppError('date query param is required', 400);

  const where = { receiptDate: parseDate(date) };
  if (brandId) where.brandId = parseId(brandId, 'Brand ID');

  const receipts = await prisma.stockReceipt.findMany({
    where,
    include: {
      product: { select: { id: true, name: true, costPrice: true } },
      brand: { select: { id: true, name: true } },
    },
    orderBy: [{ brandId: 'asc' }, { productId: 'asc' }],
  });
  res.json({ success: true, data: receipts });
});

const getAvailability = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date) throw new AppError('date query param is required', 400);

  const receiptDate = parseDate(date);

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

  const receivedMap = Object.fromEntries(
    receipts.map((r) => [r.productId, Number(r._sum.quantity ?? 0)])
  );
  const dispatchedMap = Object.fromEntries(
    dispatched.map((d) => [d.productId, Number(d._sum.quantity ?? 0)])
  );

  const result = products.map((p) => ({
    productId: p.id,
    productName: p.name,
    brandId: p.brandId,
    brandName: p.brand.name,
    received: receivedMap[p.id] ?? 0,
    dispatched: dispatchedMap[p.id] ?? 0,
    available: (receivedMap[p.id] ?? 0) - (dispatchedMap[p.id] ?? 0),
    costPrice: Number(p.costPrice),
    unitsPerContainer: p.unitsPerContainer ?? null,
  }));

  res.json({ success: true, data: result });
});

const lockKey = (brandId, date) => ({ brandId, receiptDate: new Date(date) });

/** The accountant's stock receipt lock for one brand + date (see services/accountantLock.js). */
async function readLock(db, brandId, date) {
  const row = await db.stockReceiptLock.findUnique({
    where: { brandId_receiptDate: lockKey(brandId, date) },
  });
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
  if (!isCalendarDate(date)) throw new AppError('date query param (YYYY-MM-DD) is required', 400);

  res.json({ success: true, data: await readLock(prisma, parseId(brandId, 'Brand ID'), date) });
});

const setLock = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.setStockReceiptLock, req, res);
  if (!data) return;
  if (data.date > getIndiaTomorrowStr())
    throw new AppError('Dates after tomorrow cannot be locked or unlocked', 400);

  const by = await getActingUsername(req);
  // Tomorrow is open by default. Unlocking it removes the row: an unlock row would expire at midnight and lock
  // the accountant out of that day just as it begins.
  if (!data.locked && data.date > getIndiaDateStr()) {
    await prisma.stockReceiptLock.deleteMany({ where: lockKey(data.brandId, data.date) });
  } else {
    await writeLock(data.brandId, data.date, data.locked, by);
  }

  void audit(req, data.locked ? 'stockReceipt.locked' : 'stockReceipt.unlocked', {
    brandId: data.brandId,
    businessDate: data.date,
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
  if (data.date > getIndiaTomorrowStr())
    throw new AppError('Dates after tomorrow cannot be submitted', 400);
  if ((await readLock(prisma, data.brandId, data.date)).locked) {
    throw new AppError('This date is already locked. Ask an admin to unlock it.', 403);
  }
  const saved = await prisma.stockReceipt.findMany({
    where: lockKey(data.brandId, data.date),
    select: { id: true },
    take: 1,
  });
  if (!saved.length) throw new AppError('Save stock for this date before submitting', 400);

  const by = await getActingUsername(req);
  await prisma.$transaction(async (tx) => {
    await writeLock(data.brandId, data.date, true, by, tx);
    if (data.date <= getIndiaDateStr())
      await dairyPaymentLock.write(tx, data.brandId, data.date, true, by);
  });

  void audit(req, 'stockReceipt.submitted', { brandId: data.brandId, businessDate: data.date });
  res.json({ success: true, data: { locked: true } });
});

const bulkCreate = asyncHandler(async (req, res) => {
  const data = validate(schemas.bulkStockReceipt, req, res);
  if (!data) return;

  const receiptDate = new Date(data.date);
  const routeId = data.routeId ?? 0;
  const nonZeroItems = data.items.filter((item) => item.quantity > 0);

  // The ledger is per brand, so another brand's product or route would be billed to this one.
  let routeNumber = null;
  if (routeId !== 0) {
    const route = await prisma.route.findUnique({
      where: { id: routeId },
      select: { brandId: true, routeNumber: true },
    });
    if (route?.brandId !== data.brandId)
      throw new AppError('This route does not belong to the brand', 400);
    routeNumber = route.routeNumber;
  }
  if (nonZeroItems.length) {
    const ids = [...new Set(nonZeroItems.map((item) => item.productId))];
    const known = await prisma.product.count({
      where: { id: { in: ids }, brandId: data.brandId },
    });
    if (known !== ids.length) throw new AppError('A product does not belong to the brand', 400);
  }

  // Full replace + balance cascade in one serializable transaction so two
  // concurrent saves can't lose each other's items or race on balance writes.
  const replaced = await prisma.$transaction(
    async (tx) => {
      // Past days, and any day the accountant has submitted, stay locked to them until an admin unlocks it.
      if (req.user.role === 'accountant' && (await readLock(tx, data.brandId, data.date)).locked) {
        throw new AppError(
          'Accountants can change only today and tomorrow, until submitted. Ask an admin to unlock this date.',
          403
        );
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
          data: nonZeroItems.map((item) => ({
            brandId: data.brandId,
            productId: item.productId,
            routeId,
            receiptDate,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        });
      }
      await recalculateDairyBalance(data.brandId, data.date, tx);
      return previous;
    },
    { isolationLevel: 'Serializable' }
  );

  const totalValue = money.sumBy(nonZeroItems, (i) => money.multiply(i.quantity, i.unitPrice));

  void audit(req, 'stockReceipt.saved', {
    brandId: data.brandId,
    businessDate: data.date,
    routeNumber,
    itemCount: nonZeroItems.length,
    oldAmount: money.sumBy(replaced, (row) => money.multiply(row.quantity, row.unitPrice)),
    newAmount: totalValue,
  });
  if (nonZeroItems.length) {
    void flagPrices(req, {
      title: 'Stock saved at a price other than the cost price',
      brandId: data.brandId,
      date: data.date,
      find: () => priceMismatches(nonZeroItems, data.date),
    });
  }

  res.json({ success: true, data: { saved: nonZeroItems.length } });
});

module.exports = { getAll, getAvailability, getLock, setLock, submit, bulkCreate };
