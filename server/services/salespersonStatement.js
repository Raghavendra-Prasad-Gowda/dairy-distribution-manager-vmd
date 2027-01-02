'use strict';

// A salesperson's day-by-day account statement. The admin report and the salesman's own statement both come
// from here, so the two can never show different figures or a different item order.

const prisma = require('../lib/prisma');
const {
  buildCategoryOrderMap,
  getCategoryOrder,
  compareProductsByLayout,
} = require('../utils/productLayout');

function fetchStatementData(salespersonId, fromDate, toDate) {
  const period = { gte: fromDate, lte: toDate };
  return Promise.all([
    prisma.salespersonBalance.findMany({
      where: { salespersonId, balanceDate: period },
      orderBy: { balanceDate: 'asc' },
    }),
    prisma.stockDispatch.findMany({
      where: { salespersonId, dispatchDate: period },
      include: {
        items: {
          include: {
            product: { include: { brand: { select: { name: true, displayOrder: true } } } },
          },
        },
      },
    }),
    prisma.salespersonPayment.findMany({ where: { salespersonId, paymentDate: period } }),
    // Category is a string column on product (not a relation), so its order is applied in JS.
    prisma.category.findMany({ select: { brandId: true, name: true, displayOrder: true } }),
  ]);
}

function groupByDate(payments) {
  const byDate = new Map();
  for (const p of payments) {
    const key = p.paymentDate.toISOString();
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key).push(p);
  }
  return byDate;
}

// Besides the per-day breakdown, the measures and display orders let the client's Dispatch Stock Summary tab
// re-total items across the whole period and keep them in the brand → category → product layout order.
function toItem(item, catOrder) {
  const { product } = item;
  return {
    brandName: product.brand.name,
    brandDisplayOrder: product.brand.displayOrder ?? 999,
    category: product.category ?? null,
    categoryDisplayOrder: getCategoryOrder(catOrder, product.brandId, product.category),
    productName: product.name,
    displayOrder: product.displayOrder ?? 999,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
    totalAmount: Number(item.totalAmount),
    unitType: product.unitType,
    unitSize: product.unitSize != null ? Number(product.unitSize) : null,
    unitsPerContainer: product.unitsPerContainer ?? null,
    containerType: product.containerType ?? null,
  };
}

// Top-ups are admin-loaded pre-existing dues — they ADD to what the salesman owes. They are never listed among
// collections, or the payments shown would not sum to amountPaid.
function splitPayments(payments) {
  return {
    payments: payments
      .filter((p) => !p.isTopUp)
      .map((p) => ({ amount: Number(p.amount), mode: p.paymentMode, ref: p.reference })),
    topUps: payments
      .filter((p) => p.isTopUp)
      .map((p) => ({ amount: Number(p.amount), notes: p.notes, createdBy: p.createdBy })),
  };
}

async function buildSalespersonStatement(salespersonId, fromDate, toDate) {
  const [balances, dispatches, payments, categories] = await fetchStatementData(
    salespersonId,
    fromDate,
    toDate
  );
  const catOrder = buildCategoryOrderMap(categories);
  const byLayout = compareProductsByLayout(catOrder);
  const dispatchByDate = new Map(dispatches.map((d) => [d.dispatchDate.toISOString(), d]));
  const paymentsByDate = groupByDate(payments);

  return balances.map((b) => {
    const key = b.balanceDate.toISOString();
    const items = [...(dispatchByDate.get(key)?.items ?? [])];
    return {
      date: b.balanceDate,
      openingBalance: Number(b.openingBalance),
      stockGiven: Number(b.stockGiven),
      // Part of the closing formula (opening + stockGiven + topUpAmount − amountPaid), so it must be returned.
      topUpAmount: Number(b.topUpAmount ?? 0),
      amountPaid: Number(b.amountPaid),
      closingBalance: Number(b.closingBalance),
      items: items
        .sort((x, y) => byLayout(x.product, y.product))
        .map((item) => toItem(item, catOrder)),
      ...splitPayments(paymentsByDate.get(key) ?? []),
    };
  });
}

module.exports = { buildSalespersonStatement };
