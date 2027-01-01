'use strict';

/**
 * Shared test setup for all API spec files.
 *
 * Usage in every spec:
 *
 *   const { test, ctx, makeAuthToken } = setupSuite();
 *
 *   test('...', async ({ request }) => {
 *     ctx.mockPrisma.brand.findMany.mockResolvedValue([...]);
 *     const res = await request.get('/api/v1/brands', {
 *       headers: { Authorization: `Bearer ${makeAuthToken()}` },
 *     });
 *     expect(res.status()).toBe(200);
 *   });
 */

process.env.JWT_SECRET = 'test-secret-for-ci';
process.env.NODE_ENV = 'test';
process.env.EDIT_PIN = '123456';

const { test: base } = require('@playwright/test');
const jwt = require('jsonwebtoken');
const { createMockPrisma } = require('./create-mock-prisma');
const { createTestServer } = require('./create-test-server');

const SECRET = 'test-secret-for-ci';

/** Returns a signed JWT for the single admin user. */
const makeAuthToken = () =>
  jwt.sign({ id: 1, role: 'admin', adminUserId: 1 }, SECRET, { expiresIn: '1h' });

/** Returns a signed JWT for a super admin user. */
const makeSuperAdminToken = () =>
  jwt.sign({ id: 1, role: 'superadmin', adminUserId: 1 }, SECRET, { expiresIn: '1h' });

/**
 * Returns a signed JWT for a salesman. Carries role: 'salesman' and the
 * salespersonId on which scope-by-role logic depends.
 */
const makeSalesmanToken = (salespersonId = 1) =>
  jwt.sign({ id: 100, role: 'salesman', salespersonId }, SECRET, { expiresIn: '1h' });

/** Returns a signed JWT for a dispatcher user. */
const makeDispatcherToken = () =>
  jwt.sign({ id: 2, role: 'dispatcher', adminUserId: 2 }, SECRET, { expiresIn: '1h' });

/** Returns a signed JWT for an accountant user. */
const makeAccountantToken = () =>
  jwt.sign({ id: 3, role: 'accountant', adminUserId: 3 }, SECRET, { expiresIn: '1h' });

/** Returns a JWT that expired 1 hour ago — used to test 401 path. */
const makeExpiredToken = () => jwt.sign({ id: 1 }, SECRET, { expiresIn: '-1h' });

/**
 * Sets up a complete test suite with a fresh server + mock per file.
 * Mocks are reset before each test.
 *
 * @param {object} [bcryptDefaults]  Override default mockBcrypt behaviour.
 */
function setupSuite(bcryptDefaults = {}) {
  let serverBaseURL;
  let stopServer;

  const ctx = {
    mockPrisma: null,
    mockBcrypt: {
      hash: bcryptDefaults.hash ?? (async () => 'hashed_password'),
      compare: bcryptDefaults.compare ?? (async () => false),
    },
  };

  const defaultHash = bcryptDefaults.hash ?? (async () => 'hashed_password');
  const defaultCompare = bcryptDefaults.compare ?? (async () => false);

  const test = base.extend({
    request: async ({ playwright }, use) => {
      const reqCtx = await playwright.request.newContext({ baseURL: serverBaseURL });
      await use(reqCtx);
      await reqCtx.dispose();
    },
  });

  test.beforeAll(async () => {
    ctx.mockPrisma = createMockPrisma();
    ({ baseURL: serverBaseURL, stop: stopServer } = await createTestServer(
      ctx.mockPrisma,
      ctx.mockBcrypt
    ));
  });

  test.afterAll(async () => {
    await stopServer();
  });

  test.beforeEach(() => {
    ctx.mockPrisma.reset();
    ctx.mockBcrypt.hash = defaultHash;
    ctx.mockBcrypt.compare = defaultCompare;
  });

  return {
    test,
    ctx,
    makeAuthToken,
    makeSuperAdminToken,
    makeDispatcherToken,
    makeAccountantToken,
  };
}

module.exports = {
  setupSuite,
  makeAuthToken,
  makeSuperAdminToken,
  makeSalesmanToken,
  makeExpiredToken,
  makeDispatcherToken,
  makeAccountantToken,
};
