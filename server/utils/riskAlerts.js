'use strict';

/**
 * Which dairy changes deserve a Slack card, so someone can check they are genuine. audit() asks for every business
 * change; anything not listed here (normal daily stock entry and payments) stays in the audit log only.
 */

const prisma = require('../lib/prisma');
const { getIndiaDateStr } = require('./dateUtils');

/** The day before an IST date string. */
const dayBefore = (date) => new Date(Date.parse(date) - 86_400_000).toISOString().slice(0, 10);

const rules = {
  'dairyPayment.deleted': (d) => (d.isTopUp ? 'Top-up (old dues) deleted' : 'Dairy payment deleted'),
  'dairyPayment.updated': (d) => {
    if (d.isTopUp) return 'Top-up (old dues) edited';
    if (d.oldAmount !== d.newAmount) return 'Dairy payment amount changed';
    return d.previousDate !== d.businessDate ? 'Dairy payment date changed' : null;
  },
  'dairyPayment.toppedUp': () => 'Top-up (old dues) added',
  'stockReceipt.saved': (d, today) => {
    if (d.oldAmount > 0 && d.newAmount === 0) return 'Saved stock receipt wiped';
    if (d.newAmount < d.oldAmount / 2) return 'Stock receipt value more than halved';
    return d.businessDate < dayBefore(today) && d.oldAmount !== d.newAmount ? 'Stock changed for an older date' : null;
  },
  'product.updated': (d) => (d.newCostPrice === undefined ? null : 'Product cost price changed'),
  'pin.editPinChanged': () => 'Edit PIN changed',
  'pin.plPinChanged': () => 'Profit & Loss PIN changed',
  'pin.settingsChanged': (d) => (d.plPinEnabled === false ? 'Profit & Loss PIN switched off' : null),
};

/** The card title for a change that should be checked, otherwise null. */
function riskOf(action, details, today = getIndiaDateStr()) {
  return rules[action]?.(details, today) ?? null;
}

/**
 * Stock lines saved at a price other than the product's cost price on that date. The app always sends the cost price,
 * so a difference means a direct API call or a screen left open across a price change. Same price lookup as
 * GET /products?date=: the latest price on or before the date, else the product's current one.
 */
async function priceMismatches(items, date) {
  const ids = items.map((item) => item.productId);
  const [products, history] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, costPrice: true } }),
    prisma.productCostPrice.findMany({
      where: { productId: { in: ids }, effectiveFrom: { lte: new Date(date) } },
      orderBy: { effectiveFrom: 'desc' },
    }),
  ]);
  return items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    const price = history.find((row) => row.productId === item.productId) ?? product;
    if (!product || Math.abs(Number(price.costPrice) - item.unitPrice) < 0.0001) return [];
    return [`${product.name}: saved at ₹${item.unitPrice}, cost price ₹${Number(price.costPrice)}`];
  });
}

module.exports = { riskOf, priceMismatches };
