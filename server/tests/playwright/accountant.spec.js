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
