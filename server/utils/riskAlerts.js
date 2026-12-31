'use strict';

/**
 * Which dairy and salesman changes deserve a Slack card, so someone can check they are genuine. audit() asks for every business
 * change; anything not listed here (normal daily entry, payments and collections) stays in the audit log only.
 */

const prisma = require('../lib/prisma');
const { getIndiaDateStr } = require('./dateUtils');
const { getActingUsername } = require('./actor');
const { alertRisk, alertsEnabled } = require('./errorAlerts');
const logger = require('../config/logger');

/** The day before an IST date string. */
const dayBefore = (date) => new Date(Date.parse(date) - 86_400_000).toISOString().slice(0, 10);

/** An edit to money already recorded: any edit of a top-up, else only a change of amount or date. */
const editedMoney = (noun, topUp) => (d) => {
  if (d.isTopUp) return `${topUp} edited`;
  if (d.oldAmount !== d.newAmount) return `${noun} amount changed`;
  return d.previousDate !== d.businessDate ? `${noun} date changed` : null;
};
/** A salesman's stock entry that had a value and now has none: they owe less. */
const stockRemoved = (title) => (d) => (d.oldAmount > 0 ? title : null);
const SALESMAN_TOP_UP = 'Salesman top-up (old dues)';

const rules = {
  'dairyPayment.deleted': (d) => (d.isTopUp ? 'Top-up (old dues) deleted' : 'Dairy payment deleted'),
  'dairyPayment.updated': editedMoney('Dairy payment', 'Top-up (old dues)'),
  'dairyPayment.toppedUp': () => 'Top-up (old dues) added',
  'collection.deleted': (d) => (d.isTopUp ? `${SALESMAN_TOP_UP} deleted` : 'Salesman collection deleted'),
  'collection.updated': editedMoney('Salesman collection', SALESMAN_TOP_UP),
  'collection.toppedUp': () => `${SALESMAN_TOP_UP} added`,
  'ledger.reset': () => 'Salesman ledger reset',
  'dispatch.deleted': stockRemoved('Salesman stock entry deleted'),
  'dispatch.cleared': stockRemoved('Salesman stock entry cleared'),
  'dispatch.saved': (d) => (d.newAmount < d.oldAmount / 2 ? 'Salesman stock value more than halved' : null),
  'bill.deleted': () => 'Bill deleted',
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

/**
 * Prices an admin saved for a salesman that are neither their price on that date (their own, else the product
 * default) nor the price already saved on the entry. Salesmen need no check: the server sets their prices.
 */
async function salesmanPriceMismatches(salespersonId, items, date, saved = []) {
  const ids = items.map((item) => item.productId);
  const [products, history] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, salespersonDefaultPrice: true } }),
    prisma.salespersonPrice.findMany({
      where: { salespersonId, productId: { in: ids }, effectiveFrom: { lte: new Date(date) } },
      orderBy: { effectiveFrom: 'desc' },
    }),
  ]);
  const same = (a, b) => Math.abs(Number(a) - b) < 0.0001;
  return items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return [];
    const own = history.find((row) => row.productId === item.productId);
    const price = own ? own.sellingPrice : product.salespersonDefaultPrice;
    const kept = saved.some((row) => row.productId === item.productId && same(row.unitPrice, item.unitPrice));
    if (kept || same(price, item.unitPrice)) return [];
    return [`${product.name}: saved at ₹${item.unitPrice}, their price ₹${Number(price)}`];
  });
}

/**
 * A card for the differences `find()` returns. Call it after the save and do not await it, so it can never delay or
 * fail the change. Does nothing while alerts are off.
 */
async function flagPrices(req, { title, brandId, salespersonId, date, find }) {
  if (!alertsEnabled) return;
  try {
    const differences = await find();
    if (!differences.length) return;
    const [brand, salesperson, user] = await Promise.all([
      brandId ? prisma.brand.findUnique({ where: { id: brandId }, select: { name: true } }) : null,
      salespersonId ? prisma.salesperson.findUnique({ where: { id: salespersonId }, select: { name: true } }) : null,
      getActingUsername(req, null),
    ]);
    await alertRisk(title, {
      brand: brand?.name, salesperson: salesperson?.name, businessDate: date,
      priceMismatches: differences, user, role: req.user.role,
    });
  } catch (err) {
    logger.warn(`Price check: ${err.message}`);
  }
}

module.exports = { riskOf, priceMismatches, salesmanPriceMismatches, flagPrices };
