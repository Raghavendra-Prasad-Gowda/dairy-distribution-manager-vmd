const asyncHandler = require('../middleware/asyncHandler');
const { validate, parseId, schemas } = require('../utils/validate');
const AppError = require('../utils/AppError');
const { assertFullAdmin } = require('../utils/authz');
const { getActingUsername } = require('../utils/actor');
const prisma = require('../lib/prisma');
const { recalculateDairyBalance } = require('../services/balanceService');
const { notifySlack, SLACK_EVENTS } = require('../utils/slack');
const { getIndiaDayEnd, getIndiaDateStr } = require('../utils/dateUtils');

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

const getUnlock = asyncHandler(async (req, res) => {
  const { date, brandId } = req.query;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) throw new AppError('date query param (YYYY-MM-DD) is required', 400);

  const row = await prisma.stockReceiptUnlock.findUnique({
    where: { brandId_receiptDate: { brandId: parseId(brandId, 'Brand ID'), receiptDate: new Date(date) } },
  });
  res.json({ success: true, data: { unlocked: Boolean(row) } });
});

const setUnlock = asyncHandler(async (req, res) => {
  assertFullAdmin(req);
  const data = validate(schemas.setStockReceiptUnlock, req, res);
  if (!data) return;
  // Today and tomorrow are already open to the accountant.
  if (data.date >= getIndiaDateStr()) throw new AppError('Only past dates can be locked or unlocked', 400);

  const key = { brandId: data.brandId, receiptDate: new Date(data.date) };
  const by = await getActingUsername(req);
  if (data.unlocked) {
    await prisma.stockReceiptUnlock.upsert({
      where: { brandId_receiptDate: key },
      create: { ...key, unlockedBy: by },
      update: { unlockedBy: by },
    });
  } else {
    await prisma.stockReceiptUnlock.deleteMany({ where: key });
  }

  void notifySlack(SLACK_EVENTS.STOCK_RECEIPT_LOCK_CHANGED, {
    brandId: data.brandId, date: data.date, unlocked: data.unlocked, by,
  });
  res.json({ success: true, data: { unlocked: data.unlocked } });
});

const bulkCreate = asyncHandler(async (req, res) => {
  const data = validate(schemas.bulkStockReceipt, req, res);
  if (!data) return;

  const receiptDate = new Date(data.date);
  const routeId = data.routeId ?? 0;
  const nonZeroItems = data.items.filter(item => item.quantity > 0);

  // Full replace + balance cascade in one serializable transaction so two
  // concurrent saves can't lose each other's items or race on balance writes.
  await prisma.$transaction(async (tx) => {
    // Past days are locked to the accountant unless an admin has unlocked this brand and date.
    if (req.user.role === 'accountant' && data.date < getIndiaDateStr()) {
      const unlock = await tx.stockReceiptUnlock.findUnique({
        where: { brandId_receiptDate: { brandId: data.brandId, receiptDate } },
      });
      if (!unlock) {
        throw new AppError('Accountants can only change stock receipts for today and tomorrow. Ask an admin to unlock this date.', 403);
      }
    }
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

module.exports = { getAll, getAvailability, getUnlock, setUnlock, bulkCreate };
