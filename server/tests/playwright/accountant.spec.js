'use strict';

/**
 * Accountant role — admin-tier access EXCEPT Profit & Loss, product edit and price edit.
 * Role gating is checked with a mocked Prisma (the route guard refuses before any DB call), so the
 * refusals need no data; the "still allowed" cases mock just what their handler reads.
 */

const { expect } = require('@playwright/test');
const { setupSuite } = require('../helpers/test-setup');
const { test, ctx, makeAuthToken, makeAccountantToken } = setupSuite();

const as = (token) => ({ headers: { Authorization: `Bearer ${token}` }, data: {} });

// [method, path] — every product edit / price edit / P&L endpoint.
const REFUSED = [
  ['get',    '/api/v1/reports/profit-loss'],
  ['post',   '/api/v1/pin/verify-pl'],
  ['post',   '/api/v1/products'],
  ['put',    '/api/v1/products/1'],
  ['delete', '/api/v1/products/1'],
  ['patch',  '/api/v1/products/reorder'],
  ['patch',  '/api/v1/products/salesperson-global'],
  ['delete', '/api/v1/products/1/salesperson-prices'],
  ['post',   '/api/v1/salespeople/1/prices/bulk'],
  ['post',   '/api/v1/salespeople/1/prices/copy-from/2'],
  ['post',   '/api/v1/salespeople/bulk-update'],
  ['post',   '/api/v1/salespeople/1/products/bulk'],
  ['post',   '/api/v1/salespeople/products/bulk-update'],
  ['post',   '/api/v1/brands/1/copy-products'],
  ['post',   '/api/v1/salespeople'],
  ['put',    '/api/v1/salespeople/1'],
  ['put',    '/api/v1/salespeople/reorder'],
  ['delete', '/api/v1/salespeople/1'],
  ['put',    '/api/v1/brands/1'],
  ['patch',  '/api/v1/brands/reorder'],
  ['post',   '/api/v1/categories'],
  ['put',    '/api/v1/categories/1'],
  ['delete', '/api/v1/categories/1'],
  ['patch',  '/api/v1/categories/reorder'],
  ['post',   '/api/v1/routes'],
  ['put',    '/api/v1/routes/1'],
  ['delete', '/api/v1/routes/1'],
];

test.describe('accountant — refused', () => {
  for (const [method, path] of REFUSED) {
    test(`${method.toUpperCase()} ${path} → 403`, async ({ request }) => {
      const res = await request[method](path, as(makeAccountantToken()));
      expect(res.status()).toBe(403);
    });
  }

  test('superadmin-only endpoints stay refused', async ({ request }) => {
    for (const [method, path] of [['get', '/api/v1/admin-users'], ['post', '/api/v1/brands'], ['put', '/api/v1/pin/update']]) {
      const res = await request[method](path, as(makeAccountantToken()));
      expect(res.status(), path).toBe(403);
    }
  });
});

test.describe('accountant — still allowed', () => {
  test('GET /brands (admin-tier read) → 200', async ({ request }) => {
    ctx.mockPrisma.brand.findMany.mockResolvedValue([{ id: 1, name: 'Nandini' }]);
    const res = await request.get('/api/v1/brands', as(makeAccountantToken()));
    expect(res.status()).toBe(200);
  });

  test('GET /brands?includeInactive=true is honoured for the accountant', async ({ request }) => {
    let where;
    ctx.mockPrisma.brand.findMany.mockImplementation(async (args) => { where = args.where; return []; });
    await request.get('/api/v1/brands?includeInactive=true', as(makeAccountantToken()));
    expect(where).toEqual({ isArchived: false });
  });

  test('admin is unaffected: the same product write passes the role gate', async ({ request }) => {
    const res = await request.post('/api/v1/products', as(makeAuthToken()));
    expect(res.status()).toBe(400); // reaches validation, not a 403
  });
});

test.describe('accountant — admin user management', () => {
  test('createAdminUser schema accepts role "accountant"', async () => {
    const { schemas } = require('../../utils/validate');
    const r = schemas.createAdminUser.safeParse({ username: 'acct01', password: 'Str0ng!Passw0rd', role: 'accountant' });
    expect(r.success).toBe(true);
  });
});

// ─── Payments are record-only, lock/unlock and stock receipts are today-only ───

const { getIndiaDateStr, getIndiaTomorrowStr, isUnlockActive } = require('../../utils/dateUtils');
const { mockDairyCascade } = require('../helpers/mock-cascade');
const TODAY = getIndiaDateStr();
const PAST  = '2020-01-01';

test.describe('accountant — payments cannot be edited or deleted', () => {
  for (const [method, path] of [
    ['put',    '/api/v1/dairy-payments/1'],
    ['delete', '/api/v1/dairy-payments/1'],
    ['put',    '/api/v1/salesperson-payments/1'],
    ['delete', '/api/v1/salesperson-payments/1'],
  ]) {
    test(`${method.toUpperCase()} ${path} → 403 for accountant`, async ({ request }) => {
      const res = await request[method](path, as(makeAccountantToken()));
      expect(res.status()).toBe(403);
    });
    test(`${method.toUpperCase()} ${path} passes the role gate for admin`, async ({ request }) => {
      const res = await request[method](path, as(makeAuthToken()));
      expect(res.status()).not.toBe(403);
    });
  }
});

test.describe('accountant — dispatch lock/unlock only for today', () => {
  const dispatch = (date) => ({ id: 5, salespersonId: 1, dispatchDate: new Date(date) });

  for (const action of ['lock', 'unlock']) {
    test(`${action} a past-day entry → 403`, async ({ request }) => {
      ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch(PAST));
      const res = await request.patch(`/api/v1/dispatches/5/${action}`, as(makeAccountantToken()));
      expect(res.status()).toBe(403);
    });
    test(`${action} today's entry → 200`, async ({ request }) => {
      ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch(TODAY));
      ctx.mockPrisma.stockDispatch.update.mockResolvedValue({});
      const res = await request.patch(`/api/v1/dispatches/5/${action}`, as(makeAccountantToken()));
      expect(res.status()).toBe(200);
    });
    test(`admin can ${action} a past-day entry`, async ({ request }) => {
      ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch(PAST));
      ctx.mockPrisma.stockDispatch.update.mockResolvedValue({});
      const res = await request.patch(`/api/v1/dispatches/5/${action}`, as(makeAuthToken()));
      expect(res.status()).toBe(200);
    });
  }

  test('open-for-entry on a past date → 403 for accountant', async ({ request }) => {
    const res = await request.post('/api/v1/dispatches/open-for-entry', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` },
      data: { salespersonId: 1, dispatchDate: PAST },
    });
    expect(res.status()).toBe(403);
  });
});

test.describe('accountant — stock receipts for today and tomorrow', () => {
  const body = (date) => ({ brandId: 1, date, items: [{ productId: 1, quantity: 5, unitPrice: 10 }] });
  test.beforeEach(() => {
    mockDairyCascade(ctx.mockPrisma);
    ctx.mockPrisma.product.findMany.mockResolvedValue([{ id: 1, unitsPerContainer: null }]);
  });

  test('saving a past date → 403', async ({ request }) => {
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: body(PAST),
    });
    expect(res.status()).toBe(403);
  });
  test('saving today → 200', async ({ request }) => {
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: body(TODAY),
    });
    expect(res.status()).toBe(200);
  });
  test('saving tomorrow → 200', async ({ request }) => {
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: body(getIndiaTomorrowStr()),
    });
    expect(res.status()).toBe(200);
  });
  test('saving a past date an admin unlocked → 200', async ({ request }) => {
    ctx.mockPrisma.stockReceiptLock.findUnique.mockResolvedValue({ isLocked: false, changedAt: new Date() });
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: body(PAST),
    });
    expect(res.status()).toBe(200);
  });
  test('saving after the unlock expired → 403', async ({ request }) => {
    ctx.mockPrisma.stockReceiptLock.findUnique.mockResolvedValue({ isLocked: false, changedAt: new Date(Date.now() - 86400000) });
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: body(TODAY),
    });
    expect(res.status()).toBe(403);
  });
  test('saving a submitted day → 403', async ({ request }) => {
    ctx.mockPrisma.stockReceiptLock.findUnique.mockResolvedValue({ isLocked: true });
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: body(TODAY),
    });
    expect(res.status()).toBe(403);
  });
  test('submitting today locks it', async ({ request }) => {
    const writes = [];
    ctx.mockPrisma.stockReceipt.findMany.mockResolvedValue([{ id: 1 }]);
    ctx.mockPrisma.stockReceiptLock.upsert.mockImplementation(async (args) => { writes.push(args.create.isLocked); });
    const res = await request.post('/api/v1/stock-receipts/submit', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: { brandId: 1, date: TODAY },
    });
    expect(res.status()).toBe(200);
    expect(writes).toEqual([true]);
  });
  test('locking or unlocking → 403 for accountant', async ({ request }) => {
    const res = await request.put('/api/v1/stock-receipts/lock', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` }, data: { brandId: 1, date: PAST, locked: false },
    });
    expect(res.status()).toBe(403);
  });
  test('admin unlock writes a row for today and for a past date', async ({ request }) => {
    const writes = [];
    ctx.mockPrisma.stockReceiptLock.upsert.mockImplementation(async () => { writes.push('upsert'); });
    ctx.mockPrisma.stockReceiptLock.deleteMany.mockImplementation(async () => { writes.push('delete'); });
    for (const date of [TODAY, PAST]) {
      const res = await request.put('/api/v1/stock-receipts/lock', {
        headers: { Authorization: `Bearer ${makeAuthToken()}` }, data: { brandId: 1, date, locked: false },
      });
      expect(res.status()).toBe(200);
    }
    expect(writes).toEqual(['upsert', 'upsert']);
  });
  test('admin may still save a past date', async ({ request }) => {
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAuthToken()}` }, data: body(PAST),
    });
    expect(res.status()).toBe(200);
  });
});

test.describe('accountant — remaining past-data controls', () => {
  const tok = () => ({ Authorization: `Bearer ${makeAccountantToken()}` });

  for (const [method, path] of [
    ['post',   '/api/v1/salesperson-payments/bulk-topup'],
    ['delete', '/api/v1/bills/1'],
    ['delete', '/api/v1/dispatches/finalize-day'],
  ]) {
    test(`${method.toUpperCase()} ${path} → 403 for accountant`, async ({ request }) => {
      const res = await request[method](path, { headers: tok(), data: {} });
      expect(res.status()).toBe(403);
    });
    test(`${method.toUpperCase()} ${path} passes the role gate for admin`, async ({ request }) => {
      const res = await request[method](path, { headers: { Authorization: `Bearer ${makeAuthToken()}` }, data: {} });
      expect(res.status()).not.toBe(403);
    });
  }

  test('backdated dairy payment → 403 for accountant', async ({ request }) => {
    const res = await request.post('/api/v1/dairy-payments', {
      headers: tok(), data: { brandId: 1, paymentDate: PAST, amount: 10, paymentMode: 'Cash' },
    });
    expect(res.status()).toBe(403);
  });
  test('backdated salesperson collection → 403 for accountant', async ({ request }) => {
    const res = await request.post('/api/v1/salesperson-payments', {
      headers: tok(), data: { salespersonId: 1, paymentDate: PAST, amount: 10, paymentMode: 'Cash' },
    });
    expect(res.status()).toBe(403);
  });
  test('backdated payment passes the date gate for admin', async ({ request }) => {
    const res = await request.post('/api/v1/dairy-payments', {
      headers: { Authorization: `Bearer ${makeAuthToken()}` }, data: { brandId: 1, paymentDate: PAST, amount: 10, paymentMode: 'Cash' },
    });
    expect(res.status()).not.toBe(403);
  });

  test('creating a past-dated dispatch → 403 for accountant', async ({ request }) => {
    const res = await request.post('/api/v1/dispatches', {
      headers: tok(), data: { salespersonId: 1, dispatchDate: PAST, items: [] },
    });
    expect(res.status()).toBe(403);
  });
  test('deleting a past-dated dispatch → 403 for accountant', async ({ request }) => {
    ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue({ id: 5, salespersonId: 1, dispatchDate: new Date(PAST) });
    const res = await request.delete('/api/v1/dispatches/5', { headers: tok() });
    expect(res.status()).toBe(403);
  });
});

test.describe('admin unlocks expire at 3 AM IST', () => {
  const ist = (time) => new Date(`${time}+05:30`);
  for (const [unlockedAt, now, open] of [
    ['2026-03-10T10:00:00', '2026-03-10T23:59:00', true],
    ['2026-03-10T10:00:00', '2026-03-11T02:59:59', true],
    ['2026-03-10T10:00:00', '2026-03-11T03:00:00', false],
    ['2026-03-11T01:00:00', '2026-03-11T03:00:00', false],
    ['2026-03-11T03:00:00', '2026-03-12T02:59:59', true],
  ]) {
    test(`unlocked ${unlockedAt}, read ${now} → ${open ? 'open' : 'locked'}`, () => {
      expect(isUnlockActive(ist(unlockedAt), ist(now))).toBe(open);
    });
  }
  test('no unlock time → locked', () => expect(isUnlockActive(null)).toBe(false));
});

test.describe('accountant after the day is finalized', () => {
  test('cannot save or unlock today → 403', async ({ request }) => {
    const headers = { Authorization: `Bearer ${makeAccountantToken()}` };
    ctx.mockPrisma.dispatchDayFinalization.findUnique.mockResolvedValue({ id: 1 });
    ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue({ id: 1, salespersonId: 1, dispatchDate: new Date(getIndiaDateStr()) });
    const save = await request.post('/api/v1/dispatches', {
      headers, data: { salespersonId: 1, dispatchDate: getIndiaDateStr(), items: [] },
    });
    const unlock = await request.patch('/api/v1/dispatches/1/unlock', { headers });
    expect(save.status()).toBe(403);
    expect(unlock.status()).toBe(403);
  });
});

