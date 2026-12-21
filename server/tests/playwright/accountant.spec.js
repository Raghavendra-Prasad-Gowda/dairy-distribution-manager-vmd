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

// ─── Accountant day-lock + no payment edit/delete ────────────────────────────

const { getIndiaDateStr } = require('../../utils/dateUtils');

test.describe('accountant — payment edit/delete refused', () => {
  for (const [method, path] of [
    ['put',    '/api/v1/dairy-payments/1'],
    ['delete', '/api/v1/dairy-payments/1'],
    ['put',    '/api/v1/salesperson-payments/1'],
    ['delete', '/api/v1/salesperson-payments/1'],
  ]) {
    test(`${method.toUpperCase()} ${path} → 403 for accountant, not for admin`, async ({ request }) => {
      const refused = await request[method](path, as(makeAccountantToken()));
      expect(refused.status()).toBe(403);
      // Admin passes the role gate (404 = payment not found, i.e. the handler ran).
      ctx.mockPrisma.dairyPayment.findUnique.mockResolvedValue(null);
      ctx.mockPrisma.salespersonPayment.findUnique.mockResolvedValue(null);
      const allowed = await request[method](path, {
        headers: { Authorization: `Bearer ${makeAuthToken()}` },
        data: { amount: 10, paymentDate: getIndiaDateStr(), paymentMode: 'Cash' },
      });
      expect(allowed.status()).not.toBe(403);
    });
  }
});

test.describe('accountant — stock receipts locked after the day ends', () => {
  const body = (date) => ({ brandId: 1, date, routeId: 0, items: [] });

  test('refuses a past date with 403', async ({ request }) => {
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` },
      data: body('2020-01-01'),
    });
    expect(res.status()).toBe(403);
  });

  test("allows today's date", async ({ request }) => {
    ctx.mockPrisma.$transaction.mockResolvedValue([]);
    ctx.mockPrisma.product.findMany.mockResolvedValue([]);
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` },
      data: body(getIndiaDateStr()),
    });
    expect(res.status()).toBe(200);
  });

  test('admin can still save a past date', async ({ request }) => {
    ctx.mockPrisma.$transaction.mockResolvedValue([]);
    ctx.mockPrisma.product.findMany.mockResolvedValue([]);
    const res = await request.post('/api/v1/stock-receipts/bulk', {
      headers: { Authorization: `Bearer ${makeAuthToken()}` },
      data: body('2020-01-01'),
    });
    expect(res.status()).toBe(200);
  });
});

test.describe('accountant — dispatch lock/unlock only today', () => {
  const dispatch = (date) => ({ id: 5, salespersonId: 2, dispatchDate: new Date(date), isSubmitted: true });
  const hdr = (t) => ({ headers: { Authorization: `Bearer ${t}` } });

  for (const action of ['lock', 'unlock']) {
    test(`PATCH /dispatches/:id/${action} on a past date → 403 for accountant`, async ({ request }) => {
      ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch('2020-01-01'));
      const res = await request.patch(`/api/v1/dispatches/5/${action}`, hdr(makeAccountantToken()));
      expect(res.status()).toBe(403);
    });

    test(`PATCH /dispatches/:id/${action} on a past date still works for admin`, async ({ request }) => {
      ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch('2020-01-01'));
      ctx.mockPrisma.stockDispatch.update.mockResolvedValue({});
      const res = await request.patch(`/api/v1/dispatches/5/${action}`, hdr(makeAuthToken()));
      expect(res.status()).toBe(200);
    });

    test(`PATCH /dispatches/:id/${action} today works for accountant`, async ({ request }) => {
      ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch(getIndiaDateStr()));
      ctx.mockPrisma.stockDispatch.update.mockResolvedValue({});
      const res = await request.patch(`/api/v1/dispatches/5/${action}`, hdr(makeAccountantToken()));
      expect(res.status()).toBe(200);
    });
  }

  test('POST /dispatches/open-for-entry on a past date → 403 for accountant', async ({ request }) => {
    const res = await request.post('/api/v1/dispatches/open-for-entry', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` },
      data: { salespersonId: 2, dispatchDate: '2020-01-01' },
    });
    expect(res.status()).toBe(403);
  });
});

test.describe('accountant — dispatch edit/delete only today', () => {
  const items = [{ productId: 1, quantity: 2, unitPrice: 10 }];
  const save = (request, token, date) => request.post('/api/v1/dispatches', {
    headers: { Authorization: `Bearer ${token}` },
    data: { salespersonId: 2, dispatchDate: date, items },
  });

  test('POST /dispatches on a past date → 403 for accountant', async ({ request }) => {
    expect((await save(request, makeAccountantToken(), '2020-01-01')).status()).toBe(403);
  });

  test('POST /dispatches clearing a past date → 403 for accountant', async ({ request }) => {
    const res = await request.post('/api/v1/dispatches', {
      headers: { Authorization: `Bearer ${makeAccountantToken()}` },
      data: { salespersonId: 2, dispatchDate: '2020-01-01', items: [] },
    });
    expect(res.status()).toBe(403);
  });

  test('POST /dispatches on a past date passes the gate for admin', async ({ request }) => {
    ctx.mockPrisma.adminUser.findUnique.mockResolvedValue({ username: 'a', role: 'admin' });
    ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(null);
    const res = await request.post('/api/v1/dispatches', {
      headers: { Authorization: `Bearer ${makeAuthToken()}` },
      data: { salespersonId: 2, dispatchDate: '2020-01-01', items: [] },
    });
    expect(res.status()).toBe(200);
  });

  test('DELETE /dispatches/:id on a past date → 403 for accountant', async ({ request }) => {
    ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue({ id: 5, salespersonId: 2, dispatchDate: new Date('2020-01-01') });
    const res = await request.delete('/api/v1/dispatches/5', { headers: { Authorization: `Bearer ${makeAccountantToken()}` } });
    expect(res.status()).toBe(403);
  });
});
