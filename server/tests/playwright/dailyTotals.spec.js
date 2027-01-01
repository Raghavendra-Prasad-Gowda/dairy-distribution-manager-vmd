'use strict';

/** services/dailyTotals.js — today's totals, read from the database and logged for the Grafana overview dashboard. */

const { expect } = require('@playwright/test');
const { setupSuite } = require('../helpers/test-setup');
const { mockDairyCascade } = require('../helpers/mock-cascade');

const { test, ctx } = setupSuite();

const TODAY = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
// Required inside the tests: the test server replaces the Prisma client first.
const service = () => require('../../services/dailyTotals');
const routes = [
  { id: 11, brandId: 1, routeNumber: 'R1', isActive: true },
  { id: 12, brandId: 1, routeNumber: 'R2', isActive: true },
  { id: 13, brandId: 1, routeNumber: 'Old', isActive: false },
];
const receipts = [
  { brandId: 1, routeId: 11, quantity: '10', unitPrice: '20' },
  { brandId: 1, routeId: 11, quantity: '3', unitPrice: '0.1' },
  { brandId: 2, routeId: 0, quantity: '5', unitPrice: '30' },
];

test.beforeEach(() => {
  const db = ctx.mockPrisma;
  db.brand.findMany.mockResolvedValue([
    { id: 1, name: 'Nandini' },
    { id: 2, name: 'Jersey' },
  ]);
  db.dairyBalance.findMany.mockResolvedValue([
    {
      brandId: 1,
      stockValue: '200.3',
      depositValue: '15',
      amountPaid: '100',
      openingBalance: 0,
      closingBalance: 0,
    },
    {
      brandId: 2,
      stockValue: '150',
      depositValue: '0',
      amountPaid: '50',
      openingBalance: 0,
      closingBalance: 0,
    },
  ]);
  db.route.findMany.mockResolvedValue(routes);
  db.stockReceipt.findMany.mockResolvedValue(receipts);
  db.salesperson.findMany.mockResolvedValue([
    { id: 7, name: 'Kumar', isActive: true },
    { id: 8, name: 'Ravi', isActive: true },
    { id: 9, name: 'Left, with a collection today', isActive: false },
    { id: 10, name: 'Left', isActive: false },
  ]);
  db.stockDispatch.findMany.mockResolvedValue([
    { salespersonId: 7, totalAmount: '900', isSubmitted: true },
    { salespersonId: 8, totalAmount: '100.5', isSubmitted: false },
  ]);
  db.salespersonPayment.groupBy.mockResolvedValue([
    { salespersonId: 7, _sum: { amount: '500' } },
    { salespersonId: 9, _sum: { amount: '40' } },
  ]);
  db.salespersonPaymentLock.findMany.mockResolvedValue([{ salespersonId: 7, isLocked: true }]);
  db.dispatchDayFinalization.findUnique.mockResolvedValue(null);
});

const dayRow = async () =>
  (await service().computeDailyTotals(TODAY)).find((row) => row.kind === 'day');

/** Counts how often the totals are read from the database. */
function countReads() {
  let reads = 0;
  ctx.mockPrisma.dispatchDayFinalization.findUnique.mockImplementation(async () => {
    reads += 1;
    return null;
  });
  return () => reads;
}

/** Runs `fn` with the logger replaced and returns what it logged at each level. */
async function captured(fn) {
  const logger = require('../../config/logger');
  const { info, warn } = logger;
  const lines = { info: [], warn: [] };
  logger.info = (message, meta) => lines.info.push({ message, meta });
  logger.warn = (message, meta) => lines.warn.push({ message, meta });
  try {
    await fn(lines);
  } finally {
    Object.assign(logger, { info, warn });
  }
  return lines;
}

test.describe('daily totals', () => {
  test('adds up the day, counting everyone active or with an entry or collection today', async () => {
    expect(await dayRow()).toEqual({
      date: TODAY,
      kind: 'day',
      stockGiven: 1000.5,
      collected: 540,
      paidToDairies: 150,
      submitted: 1,
      notSubmitted: 2,
      collectionsLocked: 1,
      dayFinalized: 0,
    });
  });

  test('leaves dues top-ups out of the collections', async () => {
    let query;
    ctx.mockPrisma.salespersonPayment.groupBy.mockImplementation(async (args) => {
      query = args;
      return [];
    });
    await service().computeDailyTotals(TODAY);
    expect(query.where).toEqual({ paymentDate: new Date(TODAY), isTopUp: false });
  });

  test('gives each brand its bill, and how many active routes have no stock', async () => {
    const brands = (await service().computeDailyTotals(TODAY)).filter(
      (row) => row.kind === 'brand'
    );
    expect(brands).toEqual([
      {
        date: TODAY,
        kind: 'brand',
        brandId: 1,
        brand: 'Nandini',
        stockValue: 200.3,
        depositValue: 15,
        billValue: 215.3,
        amountPaid: 100,
        routesNotSaved: 1,
      },
      {
        date: TODAY,
        kind: 'brand',
        brandId: 2,
        brand: 'Jersey',
        stockValue: 150,
        depositValue: 0,
        billValue: 150,
        amountPaid: 50,
      },
    ]);
  });

  test('works out a brand that has no saved balance for the day', async () => {
    mockDairyCascade(ctx.mockPrisma);
    ctx.mockPrisma.dairyBalance.findMany.mockResolvedValue([]);
    ctx.mockPrisma.brand.findUnique.mockResolvedValue({
      depositEnabled: false,
      depositPerLitre: 0,
    });
    expect(await dayRow()).toMatchObject({ kind: 'day' });
  });

  test('lists active routes, an inactive one only with stock, and stock without a route', async () => {
    const routeRows = async () =>
      (await service().computeDailyTotals(TODAY))
        .filter((row) => row.kind === 'route')
        .map((row) => [row.brand, row.routeNumber, row.stockValue]);
    expect(await routeRows()).toEqual([
      ['Nandini', 'R1', 200.3],
      ['Nandini', 'R2', 0],
      ['Jersey', '', 150],
    ]);

    ctx.mockPrisma.stockReceipt.findMany.mockResolvedValue([
      { brandId: 1, routeId: 13, quantity: '1', unitPrice: '20' },
      { brandId: 1, routeId: 0, quantity: '1', unitPrice: '5' },
    ]);
    expect(await routeRows()).toEqual([
      ['Nandini', 'R1', 0],
      ['Nandini', 'R2', 0],
      ['Nandini', 'Old', 20],
      ['Nandini', '', 5],
      ['Jersey', '', 0],
    ]);
  });

  test('someone who no longer counts is logged with zeros, so no old value stays on show', async () => {
    const people = (await service().computeDailyTotals(TODAY)).filter(
      (row) => row.kind === 'salesperson'
    );
    expect(people.map((row) => [row.salespersonId, row.expected])).toEqual([
      [7, 1],
      [8, 1],
      [9, 1],
      [10, 0],
    ]);
    expect(people[3]).toMatchObject({ stockGiven: 0, collected: 0, submitted: 0 });
  });

  for (const [title, locks, expected] of [
    ['none', [], 0],
    ['all', [7, 8, 9].map((salespersonId) => ({ salespersonId, isLocked: true })), 2],
  ]) {
    test(`collections locked for ${title}`, async () => {
      ctx.mockPrisma.salespersonPaymentLock.findMany.mockResolvedValue(locks);
      expect((await dayRow()).collectionsLocked).toBe(expected);
    });
  }

  test('says when the day is finalised', async () => {
    ctx.mockPrisma.dispatchDayFinalization.findUnique.mockResolvedValue({ id: 1 });
    expect((await dayRow()).dayFinalized).toBe(1);
  });

  test('logs every row, or only the changed ones', async () => {
    const all = await captured(() => service().logDailyTotals());
    expect(all.info).toHaveLength(10);
    expect(all.info.every(({ message }) => message === 'dailyTotals')).toBe(true);

    expect((await captured(() => service().logDailyTotals({ onlyChanged: true }))).info).toEqual(
      []
    );

    ctx.mockPrisma.salespersonPayment.groupBy.mockResolvedValue([
      { salespersonId: 9, _sum: { amount: '40' } },
    ]);
    const changed = await captured(() => service().logDailyTotals({ onlyChanged: true }));
    expect(changed.info.map(({ meta }) => [meta.kind, meta.salespersonId, meta.collected])).toEqual(
      [
        ['day', undefined, 40],
        ['salesperson', 7, 0],
      ]
    );
  });

  test('a database failure is a warning, never a crash', async () => {
    ctx.mockPrisma.brand.findMany.mockRejectedValue(new Error('db down'));
    const lines = await captured(() => service().logDailyTotals());
    expect(lines).toEqual({
      info: [],
      warn: [{ message: 'Daily totals failed', meta: { error: 'db down' } }],
    });
  });

  test('logs at the start and once after a burst of changes, and nothing when stopped', async () => {
    const { startDailyTotals, refreshDailyTotals } = service();
    const reads = countReads();
    await captured(async (lines) => {
      refreshDailyTotals(1); // not started: ignored
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
      expect(reads()).toBe(0);

      const stop = startDailyTotals(60000);
      await expect.poll(() => lines.info.length).toBe(10);
      refreshDailyTotals(5);
      refreshDailyTotals(5);
      await expect.poll(reads).toBe(2);
      stop();
      refreshDailyTotals(1);
      await new Promise((resolve) => {
        setTimeout(resolve, 20);
      });
      expect(reads()).toBe(2);
    });
  });

  test('repeats on the interval', async () => {
    const reads = countReads();
    await captured(async () => {
      const stop = service().startDailyTotals(5);
      await expect.poll(reads).toBeGreaterThan(2);
      stop();
    });
  });
});
