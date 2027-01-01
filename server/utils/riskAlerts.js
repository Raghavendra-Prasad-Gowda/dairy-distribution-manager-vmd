'use strict';

/**
 * Which dairy, salesman, account and lock changes deserve a Slack card, so someone can check they are genuine. audit() asks for every business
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

/** Reopening today's entry is routine for the dispatcher; only a past date is worth a card. */
const pastReopened = (title) => (d, today) => (d.businessDate < today ? title : null);
const always = (title) => () => title;

const rules = {
  'adminUser.created': always('Admin user created'),
  'adminUser.updated': always('Admin user changed'),
  'adminUser.deleted': always('Admin user deleted'),
  'adminUser.passwordChanged': always('Admin password changed'),
  'adminUser.unlocked': always('Locked admin account unlocked'),
  'adminUser.mfaDisabled': always('Two-step sign-in (MFA) turned off'),
  'adminUser.mfaNotRequired': always('Two-step sign-in (MFA) no longer required'),
  'salespersonPrices.updated': always('Salesman price changed'),
  'salespersonPrices.copied': always('Salesman prices copied'),
  'salespersonPrices.bulkUpdated': always('Price changed for several salesmen'),
  'product.salespersonAccessUpdated': always('Salesman default price or access changed'),
  'product.salespersonPricesCleared': (d) => (d.count > 0 ? 'Salesman prices cleared' : null),
  'salesperson.productAccessUpdated': always('Salesman product access changed'),
  'depositTopUp.created': always('Deposit top-up added'),
  'depositTopUp.deleted': always('Deposit top-up deleted'),
  'brand.updated': (d) =>
    /\bdeposit/.test(d.changed ?? '') ? 'Brand deposit settings changed' : null,
  'category.updated': (d) => (d.depositChanged ? 'Category deposit setting changed' : null),
  'dairyPayment.unlocked': always('Dairy payments unlocked'),
  'stockReceipt.unlocked': always('Stock receipt unlocked'),
  'collection.unlocked': always('Salesman collections unlocked'),
  'collection.unlockedAll': always('Collections unlocked for all salesmen'),
  'dispatch.unlocked': pastReopened('Past stock entry unlocked'),
  'dispatch.opened': pastReopened('Past date opened for stock entry'),
  'dispatchDay.unfinalized': always('Finalised day reversed'),
  'dairyPayment.deleted': (d) =>
    d.isTopUp ? 'Top-up (old dues) deleted' : 'Dairy payment deleted',
  'dairyPayment.updated': editedMoney('Dairy payment', 'Top-up (old dues)'),
  'dairyPayment.toppedUp': () => 'Top-up (old dues) added',
  'collection.deleted': (d) =>
    d.isTopUp ? `${SALESMAN_TOP_UP} deleted` : 'Salesman collection deleted',
  'collection.updated': editedMoney('Salesman collection', SALESMAN_TOP_UP),
  'collection.toppedUp': () => `${SALESMAN_TOP_UP} added`,
  'ledger.reset': () => 'Salesman ledger reset',
  'dispatch.deleted': stockRemoved('Salesman stock entry deleted'),
  'dispatch.cleared': stockRemoved('Salesman stock entry cleared'),
  'dispatch.saved': (d) =>
    d.newAmount < d.oldAmount / 2 ? 'Salesman stock value more than halved' : null,
  'bill.deleted': () => 'Bill deleted',
  'stockReceipt.saved': (d, today) => {
    if (d.oldAmount > 0 && d.newAmount === 0) return 'Saved stock receipt wiped';
    if (d.newAmount < d.oldAmount / 2) return 'Stock receipt value more than halved';
    return d.businessDate < dayBefore(today) && d.oldAmount !== d.newAmount
      ? 'Stock changed for an older date'
      : null;
  },
  'product.updated': (d) => {
    if (d.newCostPrice !== undefined) return 'Product cost price changed';
    return d.depositChanged ? 'Product deposit setting changed' : null;
  },
  'pin.editPinChanged': () => 'Edit PIN changed',
  'pin.plPinChanged': () => 'Profit & Loss PIN changed',
  'pin.settingsChanged': (d) =>
    d.plPinEnabled === false ? 'Profit & Loss PIN switched off' : null,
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
    prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, costPrice: true },
    }),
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

/** What a salesman pays per product on a date: their own latest price, else the product default. */
async function salesmanPrices(salespersonId, productIds, date) {
  const [products, history] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, salespersonDefaultPrice: true },
    }),
    prisma.salespersonPrice.findMany({
      where: {
        salespersonId,
        productId: { in: productIds },
        effectiveFrom: { lte: new Date(date) },
      },
      orderBy: { effectiveFrom: 'desc' },
    }),
  ]);
  return new Map(
    products.map((p) => {
      const own = history.find((row) => row.productId === p.id);
      return [
        p.id,
        { name: p.name, price: Number(own ? own.sellingPrice : p.salespersonDefaultPrice) },
      ];
    })
  );
}

/**
 * `Milk: ₹28 → ₹26` for each price about to change. Call it before the save. Undefined while alerts are off or if
 * the lookup fails: it only adds detail to the card, so it must never fail the change.
 */
async function describePriceChanges(salespersonId, items, date) {
  if (!alertsEnabled) return undefined;
  try {
    const old = await salesmanPrices(
      salespersonId,
      items.map((item) => item.productId),
      date
    );
    return items.flatMap(({ productId, sellingPrice }) => {
      const before = old.get(productId);
      return before && before.price !== sellingPrice
        ? [`${before.name}: ₹${before.price} → ₹${sellingPrice}`]
        : [];
    });
  } catch (err) {
    logger.warn(`Price change lookup: ${err.message}`);
    return undefined;
  }
}

/**
 * Prices an admin saved for a salesman that are neither their price on that date (their own, else the product
 * default) nor the price already saved on the entry. Salesmen need no check: the server sets their prices.
 */
async function salesmanPriceMismatches(salespersonId, items, date, saved = []) {
  const prices = await salesmanPrices(
    salespersonId,
    items.map((item) => item.productId),
    date
  );
  const same = (x, y) => Math.abs(Number(x) - y) < 0.0001;
  return items.flatMap((item) => {
    const theirs = prices.get(item.productId);
    if (!theirs) return [];
    const kept = saved.some(
      (row) => row.productId === item.productId && same(row.unitPrice, item.unitPrice)
    );
    if (kept || same(theirs.price, item.unitPrice)) return [];
    return [`${theirs.name}: saved at ₹${item.unitPrice}, their price ₹${theirs.price}`];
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
      salespersonId
        ? prisma.salesperson.findUnique({ where: { id: salespersonId }, select: { name: true } })
        : null,
      getActingUsername(req, null),
    ]);
    await alertRisk(title, {
      brand: brand?.name,
      salesperson: salesperson?.name,
      businessDate: date,
      priceMismatches: differences,
      user,
      role: req.user.role,
    });
  } catch (err) {
    logger.warn(`Price check: ${err.message}`);
  }
}

module.exports = {
  riskOf,
  priceMismatches,
  salesmanPriceMismatches,
  describePriceChanges,
  flagPrices,
};
