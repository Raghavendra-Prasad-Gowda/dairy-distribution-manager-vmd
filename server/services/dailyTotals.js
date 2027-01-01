'use strict';

/**
 * Today's (IST) business totals for the Grafana overview dashboard, read from the database with the same rules as the
 * app's own screens. The dashboard shows the latest logged value and never adds up changes itself, so an edit, an
 * unlock, a ledger reset or a lost log line cannot leave a wrong total behind.
 */

const prisma = require('../lib/prisma');
const logger = require('../config/logger');
const { DAILY_TOTALS_MESSAGE } = require('../config/lokiTransport');
const { dairyBalancesOn } = require('./balanceService');
const { isDayFinalizedForDispatcher } = require('./dispatchDayFinalization');
const { isLockedForAccountant } = require('./accountantLock');
const { getIndiaDateStr } = require('../utils/dateUtils');
const money = require('../utils/money');

const INTERVAL_MS = 10 * 60 * 1000;
const AFTER_CHANGE_MS = 2000;

const LOCKED = { NONE: 0, SOME: 1, ALL: 2 };

// Adding decimals as floats leaves tails such as 0.30000000000000004.
const sumOf = (rows, field) => money.round(money.sumBy(rows, (row) => row[field]));

async function brandRows(date) {
  const day = new Date(date);
  const [balances, routes, receipts] = await Promise.all([
    dairyBalancesOn(date),
    prisma.route.findMany({ orderBy: [{ displayOrder: 'asc' }, { routeNumber: 'asc' }] }),
    prisma.stockReceipt.findMany({
      where: { receiptDate: day },
      select: { brandId: true, routeId: true, quantity: true, unitPrice: true },
    }),
  ]);

  return balances.flatMap(({ brandId, brandName, stockValue, depositValue, amountPaid }) => {
    const valueByRoute = new Map();
    for (const { routeId, quantity, unitPrice } of receipts.filter((r) => r.brandId === brandId)) {
      valueByRoute.set(
        routeId,
        money.add(valueByRoute.get(routeId), money.multiply(quantity, unitPrice))
      );
    }
    const brandRoutes = routes.filter((r) => r.brandId === brandId);
    const active = brandRoutes.filter((r) => r.isActive);
    // An inactive route still counts on a day it received stock; route 0 is stock entered without a route.
    const shown = brandRoutes.filter((r) => r.isActive || valueByRoute.has(r.id));
    if (!shown.length || valueByRoute.has(0)) shown.push({ id: 0, routeNumber: '' });

    return [
      {
        kind: 'brand',
        brandId,
        brand: brandName,
        stockValue: money.round(stockValue),
        depositValue: money.round(depositValue),
        billValue: money.round(money.add(stockValue, depositValue)),
        amountPaid: money.round(amountPaid),
        ...(active.length && {
          routesNotSaved: active.filter((r) => !valueByRoute.has(r.id)).length,
        }),
      },
      ...shown.map((r) => ({
        kind: 'route',
        brandId,
        brand: brandName,
        routeId: r.id,
        routeNumber: r.routeNumber,
        stockValue: money.round(valueByRoute.get(r.id) ?? 0),
      })),
    ];
  });
}

async function salespersonRows(date) {
  const day = new Date(date);
  const [people, dispatches, payments, locks] = await Promise.all([
    prisma.salesperson.findMany({ select: { id: true, name: true, isActive: true } }),
    prisma.stockDispatch.findMany({
      where: { dispatchDate: day },
      select: { salespersonId: true, totalAmount: true, isSubmitted: true },
    }),
    prisma.salespersonPayment.groupBy({
      by: ['salespersonId'],
      where: { paymentDate: day, isTopUp: false },
      _sum: { amount: true },
    }),
    prisma.salespersonPaymentLock.findMany({ where: { paymentDate: day } }),
  ]);
  const byPerson = (rows) => new Map(rows.map((row) => [row.salespersonId, row]));
  const [dispatchOf, paymentOf, lockOf] = [dispatches, payments, locks].map(byPerson);

  // Everyone gets a row, so a person who no longer counts today is logged with zeros and no old value stays on show.
  return people.map((p) => ({
    kind: 'salesperson',
    salespersonId: p.id,
    salesperson: p.name,
    expected: p.isActive || dispatchOf.has(p.id) || paymentOf.has(p.id) ? 1 : 0,
    stockGiven: money.round(dispatchOf.get(p.id)?.totalAmount ?? 0),
    collected: money.round(paymentOf.get(p.id)?._sum.amount ?? 0),
    submitted: dispatchOf.get(p.id)?.isSubmitted ? 1 : 0,
    collectionsLocked: isLockedForAccountant(lockOf.get(p.id), date) ? 1 : 0,
  }));
}

/** One row for the day, then one per brand, route and salesperson. */
async function computeDailyTotals(date = getIndiaDateStr()) {
  const [brands, people, finalized] = await Promise.all([
    brandRows(date),
    salespersonRows(date),
    isDayFinalizedForDispatcher(date),
  ]);
  const expected = people.filter((p) => p.expected);
  const submitted = sumOf(expected, 'submitted');
  const locked = sumOf(expected, 'collectionsLocked');

  const day = {
    kind: 'day',
    stockGiven: sumOf(people, 'stockGiven'),
    collected: sumOf(people, 'collected'),
    paidToDairies: sumOf(
      brands.filter((r) => r.kind === 'brand'),
      'amountPaid'
    ),
    submitted,
    notSubmitted: expected.length - submitted,
    collectionsLocked:
      locked === 0 ? LOCKED.NONE : locked === expected.length ? LOCKED.ALL : LOCKED.SOME,
    dayFinalized: finalized ? 1 : 0,
  };
  return [day, ...brands, ...people].map((row) => ({ date, ...row }));
}

let started = false;
let pending = null;
let lastRun = Promise.resolve();
let lastLogged = new Set();

/** Logs every row, or with `onlyChanged` just those that differ from the last run. Never throws. */
async function logDailyTotals({ onlyChanged = false } = {}) {
  try {
    const rows = await computeDailyTotals();
    const previous = lastLogged;
    lastLogged = new Set(rows.map((row) => JSON.stringify(row)));
    for (const row of rows) {
      if (!onlyChanged || !previous.has(JSON.stringify(row)))
        logger.info(DAILY_TOTALS_MESSAGE, row);
    }
  } catch (err) {
    logger.warn('Daily totals failed', { error: err.message });
  }
}

// One run at a time, so an older reading can never be logged after a newer one.
function queueRun(options) {
  lastRun = lastRun.then(() => logDailyTotals(options));
  return lastRun;
}

/** Logs the totals now and then regularly, which also starts a new day and replaces any line that was lost. */
function startDailyTotals(intervalMs = INTERVAL_MS) {
  started = true;
  void queueRun();
  const timer = setInterval(() => void queueRun(), intervalMs).unref(); // unref: must not keep a stopping process alive
  return () => {
    started = false;
    clearInterval(timer);
    clearTimeout(pending);
    pending = null;
  };
}

/** Call after a saved change: refreshes the totals shortly after, once for a burst of changes. */
function refreshDailyTotals(delayMs = AFTER_CHANGE_MS) {
  if (!started || pending) return;
  pending = setTimeout(() => {
    pending = null;
    void queueRun({ onlyChanged: true });
  }, delayMs).unref();
}

module.exports = { computeDailyTotals, logDailyTotals, startDailyTotals, refreshDailyTotals };
