'use strict';

const asyncHandler = require('../../middleware/asyncHandler');
const { parseId, parseDate } = require('../../utils/validate');
const AppError = require('../../utils/AppError');
const prisma = require('../../lib/prisma');
const { buildCategoryOrderMap, getCategoryOrder } = require('../../utils/productLayout');
const { assertAdmin } = require('./_shared');
const money = require('../../utils/money');

/** How a pack is measured and counted, as the report prints it. */
function packDetails(product) {
  return {
    unitsPerContainer: product.unitsPerContainer ?? null,
    containerType: product.containerType ?? null,
    unitSize: product.unitType === 'ml' ? (product.unitSize ?? null) : null,
    unitSizeGrams: product.unitType === 'gram' ? (product.unitSize ?? null) : null,
    costPrice: Number(product.costPrice ?? 0),
    displayOrder: product.displayOrder ?? 0,
  };
}

function toReceiptRow(r, routeMap, catOrderMap) {
  return {
    brandName: r.brand.name,
    brandDisplayOrder: r.brand.displayOrder ?? 0,
    productName: r.product.name,
    category: r.product.category ?? null,
    categoryDisplayOrder: getCategoryOrder(catOrderMap, r.brandId, r.product.category),
    quantity: Number(r.quantity),
    unitPrice: Number(r.unitPrice),
    amount: money.multiply(r.quantity, r.unitPrice),
    routeNumber: r.routeId !== 0 ? (routeMap.get(r.routeId) ?? null) : null,
    ...packDetails(r.product),
  };
}

function toDispatchRow(d) {
  return {
    salespersonName: d.salesperson.name,
    totalAmount: money.sumBy(d.items, (i) => i.totalAmount),
    items: d.items.map((i) => ({
      brandName: i.product.brand.name,
      productName: i.product.name,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unitPrice),
      totalAmount: Number(i.totalAmount),
    })),
  };
}

const stockSummary = asyncHandler(async (req, res) => {
  assertAdmin(req);
  const { from, to, brandId, date, routeId } = req.query;

  // Support legacy single-date param
  const fromStr = from ?? date;
  const toStr = to ?? date;
  if (!fromStr) throw new AppError('from (or date) query param is required', 400);

  const fromDate = parseDate(fromStr, 'from');
  const toDate = parseDate(toStr, 'to');
  const brandFilter = brandId ? parseId(brandId, 'Brand ID') : null;
  const routeFilter = routeId != null && routeId !== '' ? parseId(routeId, 'Route ID') : null;

  const [receipts, dispatches, allRoutes, allCategories] = await Promise.all([
    prisma.stockReceipt.findMany({
      where: {
        receiptDate: { gte: fromDate, lte: toDate },
        ...(brandFilter ? { brandId: brandFilter } : {}),
        ...(routeFilter !== null ? { routeId: routeFilter } : {}),
      },
      include: {
        product: {
          select: {
            name: true,
            category: true,
            unitsPerContainer: true,
            costPrice: true,
            displayOrder: true,
            unitSize: true,
            unitType: true,
            containerType: true,
          },
        },
        brand: { select: { name: true, displayOrder: true } },
      },
      orderBy: [
        { receiptDate: 'asc' },
        { brandId: 'asc' },
        { routeId: 'asc' },
        { productId: 'asc' },
      ],
    }),
    prisma.stockDispatch.findMany({
      where: { dispatchDate: { gte: fromDate, lte: toDate } },
      include: {
        salesperson: { select: { name: true } },
        items: {
          where: brandFilter ? { product: { brandId: brandFilter } } : {},
          include: { product: { include: { brand: { select: { name: true } } } } },
        },
      },
      orderBy: [{ dispatchDate: 'asc' }, { salesperson: { name: 'asc' } }],
    }),
    prisma.route.findMany({ select: { id: true, routeNumber: true } }),
    prisma.category.findMany({
      where: brandFilter ? { brandId: brandFilter } : {},
      select: { brandId: true, name: true, displayOrder: true },
    }),
  ]);
  const routeMap = new Map(allRoutes.map((r) => [r.id, r.routeNumber]));
  const catOrderMap = buildCategoryOrderMap(allCategories);

  // Build date-keyed map
  const dateMap = new Map();
  const ensureDay = (key) => {
    if (!dateMap.has(key)) dateMap.set(key, { date: key, receipts: [], dispatches: [] });
    return dateMap.get(key);
  };

  for (const r of receipts) {
    const key = r.receiptDate.toISOString().slice(0, 10);
    ensureDay(key).receipts.push(toReceiptRow(r, routeMap, catOrderMap));
  }

  const filteredDispatches = brandFilter
    ? dispatches.filter((d) => d.items.length > 0)
    : dispatches;

  for (const d of filteredDispatches) {
    const key = d.dispatchDate.toISOString().slice(0, 10);
    ensureDay(key).dispatches.push(toDispatchRow(d));
  }

  const rows = [...dateMap.keys()].sort().map((key) => {
    const day = dateMap.get(key);
    return {
      ...day,
      totalReceived: money.sumBy(day.receipts, (r) => r.amount),
      totalDispatched: money.sumBy(day.dispatches, (d) => d.totalAmount),
    };
  });

  res.json({
    success: true,
    data: {
      from: fromStr,
      to: toStr,
      grandTotalReceived: money.sumBy(rows, (r) => r.totalReceived),
      grandTotalDispatched: money.sumBy(rows, (r) => r.totalDispatched),
      rows,
    },
  });
});

module.exports = { stockSummary };
