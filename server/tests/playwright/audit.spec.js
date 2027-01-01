'use strict';

/** utils/audit.js — the audit line each business change writes for Grafana. */

const { expect } = require('@playwright/test');
const jwt = require('jsonwebtoken');
const otplib = require('otplib');
const { setupSuite, makeSalesmanToken } = require('../helpers/test-setup');
const mfaCrypto = require('../../utils/mfaCrypto');
const { mockDairyCascade, mockSalespersonCascade } = require('../helpers/mock-cascade');

const { test, ctx, makeAuthToken, makeSuperAdminToken, makeDispatcherToken } = setupSuite();

const ist = (days = 0) =>
  new Date(Date.now() + days * 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const TODAY = ist();
const PAST = ist(-3);

/** Sends the request and returns the audit lines it wrote. */
async function auditLines(request, { token, method, path, data, status = 200, count = 1 }) {
  // Required here: the test server loads its own copy of the modules.
  const logger = require('../../config/logger');
  const lines = [];
  const original = logger.info;
  logger.info = (message, meta) => {
    if (message === 'audit') lines.push(meta);
  };
  try {
    const res = await request[method](`/api/v1${path}`, {
      data,
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status()).toBe(status);
    await expect.poll(() => lines.length).toBe(count);
  } finally {
    logger.info = original;
  }
  return lines;
}

const payment = {
  id: 5,
  salespersonId: 7,
  brandId: 1,
  amount: '5000',
  paymentDate: new Date(PAST),
  createdBy: 'ravi',
};
const dispatch = (extra = {}) => ({
  id: 4,
  salespersonId: 7,
  dispatchDate: new Date(TODAY),
  totalAmount: '900',
  isSubmitted: false,
  isAdminUnlocked: false,
  items: [],
  ...extra,
});
const items = [{ productId: 1, quantity: 10, unitPrice: 20 }];

test.beforeEach(() => {
  const db = ctx.mockPrisma;
  ctx.mockBcrypt.compare = async () => true;
  db.adminUser.findUnique.mockResolvedValue({ id: 1, username: 'boss', role: 'admin' });
  db.salesperson.findUnique.mockResolvedValue({ id: 7, name: 'Kumar' });
  mockDairyCascade(db);
  mockSalespersonCascade(db);
  db.brand.findUnique.mockResolvedValue({
    id: 1,
    name: 'Nandini',
    depositEnabled: false,
    depositPerLitre: 0,
  });
  db.salespersonPayment.findUnique.mockResolvedValue(payment);
  db.salespersonPayment.create.mockResolvedValue(payment);
  db.dairyPayment.findUnique.mockResolvedValue(payment);
  db.dairyPayment.create.mockResolvedValue(payment);
});

const boss = { user: 'boss', role: 'admin' };
const kumar = { salespersonId: 7, salesperson: 'Kumar' };
const nandini = { brandId: 1, brand: 'Nandini' };
const pay = { amount: 500, paymentDate: PAST };

// [title, request, expected line, extra mocks]
const CASES = [
  [
    'a collection recorded today is not a past-day change',
    {
      method: 'post',
      path: '/salesperson-payments',
      data: { salespersonId: 7, amount: 500, paymentDate: TODAY },
      status: 201,
    },
    {
      ...boss,
      ...kumar,
      action: 'collection.created',
      businessDate: TODAY,
      newAmount: 500,
      pastDay: false,
    },
  ],
  [
    'an edited collection keeps the old amount, and who recorded it',
    { method: 'put', path: '/salesperson-payments/5', data: pay },
    {
      ...boss,
      ...kumar,
      action: 'collection.updated',
      oldAmount: 5000,
      newAmount: 500,
      recordedBy: 'ravi',
      pastDay: true,
    },
  ],
  [
    'a collection moved from a past day to today is a past-day change',
    { method: 'put', path: '/salesperson-payments/5', data: { ...pay, paymentDate: TODAY } },
    { action: 'collection.updated', businessDate: TODAY, previousDate: PAST, pastDay: true },
  ],
  [
    'a deleted collection keeps its amount and date',
    { method: 'delete', path: '/salesperson-payments/5' },
    {
      ...boss,
      ...kumar,
      action: 'collection.deleted',
      oldAmount: 5000,
      businessDate: PAST,
      recordedBy: 'ravi',
    },
  ],
  [
    'collections unlocked for one salesperson',
    {
      method: 'put',
      path: '/salesperson-payments/lock',
      data: { salespersonId: 7, date: PAST, locked: false },
    },
    { ...boss, ...kumar, action: 'collection.unlocked', businessDate: PAST, pastDay: true },
  ],
  [
    'collections locked for everyone',
    { method: 'put', path: '/salesperson-payments/lock-all', data: { date: TODAY, locked: true } },
    { ...boss, action: 'collection.lockedAll', businessDate: TODAY, count: 2 },
    (db) => db.salesperson.findMany.mockResolvedValue([{ id: 7 }, { id: 8 }]),
  ],
  [
    'a dairy payment recorded',
    { method: 'post', path: '/dairy-payments', data: { brandId: 1, ...pay }, status: 201 },
    { ...boss, ...nandini, action: 'dairyPayment.created', newAmount: 500, pastDay: true },
  ],
  [
    'a dairy payment edited',
    { method: 'put', path: '/dairy-payments/5', data: pay },
    { ...nandini, action: 'dairyPayment.updated', oldAmount: 5000, newAmount: 500 },
  ],
  [
    'a dairy payment deleted',
    { method: 'delete', path: '/dairy-payments/5' },
    { ...nandini, action: 'dairyPayment.deleted', oldAmount: 5000 },
  ],
  [
    'dairy payments locked',
    {
      method: 'put',
      path: '/dairy-payments/lock',
      data: { brandId: 1, date: TODAY, locked: true },
    },
    { ...nandini, action: 'dairyPayment.locked', businessDate: TODAY },
  ],
  [
    'a stock receipt replaces the old value, with its route',
    {
      method: 'post',
      path: '/stock-receipts/bulk',
      data: { brandId: 1, date: TODAY, routeId: 2, items },
    },
    {
      ...boss,
      ...nandini,
      action: 'stockReceipt.saved',
      routeNumber: 'R2',
      itemCount: 1,
      oldAmount: 60,
      newAmount: 200,
    },
    (db) => {
      db.route.findUnique.mockResolvedValue({ brandId: 1, routeNumber: 'R2' });
      db.product.count.mockResolvedValue(1);
      db.product.findMany.mockResolvedValue([]);
      // Only the read of the rows being replaced is limited to a route.
      db.stockReceipt.findMany.mockImplementation(async ({ where }) =>
        where.routeId === 2 ? [{ quantity: '3', unitPrice: '20' }] : []
      );
    },
  ],
  [
    'a stock receipt unlocked',
    {
      method: 'put',
      path: '/stock-receipts/lock',
      data: { brandId: 1, date: PAST, locked: false },
    },
    { ...nandini, action: 'stockReceipt.unlocked', pastDay: true },
  ],
  [
    'a new stock entry has no old amount',
    {
      method: 'post',
      path: '/dispatches',
      data: { salespersonId: 7, dispatchDate: TODAY, items },
      status: 201,
    },
    { ...boss, ...kumar, action: 'dispatch.saved', newAmount: 200, oldAmount: undefined },
    (db) => {
      db.stockDispatch.findUnique.mockResolvedValue(null);
      db.stockDispatch.create.mockResolvedValue(dispatch());
    },
  ],
  [
    'a changed stock entry has both amounts',
    { method: 'post', path: '/dispatches', data: { salespersonId: 7, dispatchDate: TODAY, items } },
    { ...kumar, action: 'dispatch.saved', oldAmount: 900, newAmount: 200 },
  ],
  [
    'a cleared stock entry',
    {
      method: 'post',
      path: '/dispatches',
      data: { salespersonId: 7, dispatchDate: TODAY, items: [] },
    },
    { ...kumar, action: 'dispatch.cleared', oldAmount: 900, newAmount: 0 },
  ],
  [
    'a cleared stock entry that stays unlocked',
    {
      method: 'post',
      path: '/dispatches',
      data: { salespersonId: 7, dispatchDate: TODAY, items: [] },
    },
    { ...kumar, action: 'dispatch.cleared', oldAmount: 900, newAmount: 0 },
    (db) => db.stockDispatch.findUnique.mockResolvedValue(dispatch({ isAdminUnlocked: true })),
  ],
  [
    'a deleted stock entry',
    { method: 'delete', path: '/dispatches/4' },
    { ...kumar, action: 'dispatch.deleted', oldAmount: 900, businessDate: TODAY },
  ],
  [
    'a stock entry locked',
    { method: 'patch', path: '/dispatches/4/lock' },
    { ...kumar, action: 'dispatch.locked', businessDate: TODAY },
  ],
  [
    'a past stock entry unlocked',
    { method: 'patch', path: '/dispatches/4/unlock' },
    { ...boss, ...kumar, action: 'dispatch.unlocked', businessDate: PAST, pastDay: true },
    (db) =>
      db.stockDispatch.findUnique.mockResolvedValue(dispatch({ dispatchDate: new Date(PAST) })),
  ],
  [
    'a date opened for entry',
    {
      method: 'post',
      path: '/dispatches/open-for-entry',
      data: { salespersonId: 7, dispatchDate: PAST },
    },
    { ...kumar, action: 'dispatch.opened', businessDate: PAST, pastDay: true },
  ],
  [
    'finalising the day',
    { as: 'dispatcher', method: 'post', path: '/dispatches/finalize-day' },
    { role: 'dispatcher', action: 'dispatchDay.finalized', businessDate: TODAY },
    (db) => db.dispatchDayFinalization.findUnique.mockResolvedValue(null),
  ],
  [
    'reversing it',
    { method: 'delete', path: '/dispatches/finalize-day' },
    { ...boss, action: 'dispatchDay.unfinalized', businessDate: TODAY },
    (db) => db.dispatchDayFinalization.findUnique.mockResolvedValue({ id: 1 }),
  ],
  [
    'a deleted bill',
    { method: 'delete', path: '/bills/3' },
    {
      ...boss,
      ...kumar,
      action: 'bill.deleted',
      billNumber: 12,
      oldAmount: 700,
      recordedBy: 'ravi',
    },
    (db) =>
      db.bill.findUnique.mockResolvedValue({
        id: 3,
        billNumber: 12,
        salespersonId: 7,
        totalAmount: '700',
        createdBy: 'ravi',
      }),
  ],
  [
    'salesperson prices',
    {
      method: 'post',
      path: '/salespeople/7/prices/bulk',
      data: { effectiveFrom: TODAY, prices: [{ productId: 1, sellingPrice: 30 }] },
    },
    { ...boss, ...kumar, action: 'salespersonPrices.updated', count: 1, effectiveFrom: TODAY },
  ],
  [
    'product access changed for one salesman',
    {
      method: 'post',
      path: '/salespeople/7/products/bulk',
      data: { products: [{ productId: 1, isEnabled: false }] },
    },
    {
      ...boss,
      ...kumar,
      action: 'salesperson.productAccessUpdated',
      count: 1,
      enabled: 0,
      disabled: 1,
    },
  ],
  [
    'product access changed for several salesmen',
    {
      method: 'post',
      path: '/salespeople/products/bulk-update',
      data: { salespersonIds: [7, 8], products: [{ productId: 1, isEnabled: true }] },
    },
    {
      ...boss,
      action: 'salesperson.productAccessUpdated',
      salesmen: 2,
      count: 1,
      enabled: 1,
      disabled: 0,
    },
  ],
  [
    'a product price change keeps the old price',
    { method: 'put', path: '/products/1', data: { costPrice: 25 } },
    {
      ...boss,
      ...nandini,
      action: 'product.updated',
      product: 'Curd',
      oldCostPrice: 22,
      newCostPrice: 25,
    },
    (db) => {
      db.productCostPrice.findFirst.mockResolvedValue({ costPrice: '22' });
      db.product.update.mockResolvedValue({ id: 1, brandId: 1, name: 'Curd', isActive: true });
    },
  ],
  [
    'a deactivated product',
    { method: 'delete', path: '/products/1' },
    { ...nandini, action: 'product.deactivated', product: 'Curd' },
    (db) =>
      db.product.update.mockResolvedValue({
        id: 1,
        brandId: 1,
        name: 'Curd',
        brand: { name: 'Nandini' },
      }),
  ],
  [
    'a salesperson password change, without the password',
    { method: 'put', path: '/salespeople/7', data: { password: 'new-secret-1' } },
    { ...kumar, action: 'salesperson.updated', passwordChanged: true },
    (db) => db.salesperson.update.mockResolvedValue({ id: 7, name: 'Kumar', isActive: true }),
  ],
  [
    'a new brand',
    { as: 'superadmin', method: 'post', path: '/brands', data: { name: 'Heritage' }, status: 201 },
    { action: 'brand.created', target: 'Heritage', brandId: 4, brand: 'Heritage' },
    (db) => db.brand.create.mockResolvedValue({ id: 4, name: 'Heritage' }),
  ],
  [
    'a brand deposit change',
    { method: 'put', path: '/brands/1', data: { depositEnabled: true, depositPerLitre: 2 } },
    {
      ...boss,
      ...nandini,
      action: 'brand.updated',
      changed: 'depositEnabled, depositPerLitre',
      depositEnabled: true,
      depositPerLitre: 2,
    },
    (db) =>
      db.brand.update.mockResolvedValue({
        id: 1,
        name: 'Nandini',
        isActive: true,
        isArchived: false,
        depositEnabled: true,
        depositPerLitre: '2',
      }),
  ],
  [
    'products copied from another brand',
    { method: 'post', path: '/brands/1/copy-products', data: { sourceBrandId: 2 } },
    {
      ...boss,
      ...nandini,
      action: 'brand.productsCopied',
      target: 'Nandini',
      copiedFrom: 'Jersey',
      count: 0,
    },
    (db) => {
      db.brand.findUnique.mockImplementation(async ({ where }) => ({
        id: where.id,
        name: where.id === 1 ? 'Nandini' : 'Jersey',
      }));
      for (const model of ['category', 'product', 'salespersonProduct', 'salespersonPrice'])
        db[model].findMany.mockResolvedValue([]);
    },
  ],
  [
    'a new category',
    { method: 'post', path: '/categories', data: { brandId: 1, name: 'Milk' }, status: 201 },
    { ...boss, ...nandini, action: 'category.created', target: 'Milk' },
    (db) => db.category.create.mockResolvedValue({ id: 2, brandId: 1, name: 'Milk' }),
  ],
  [
    'a category deposit switched on',
    { method: 'put', path: '/categories/2', data: { depositEnabled: true } },
    { ...nandini, action: 'category.updated', target: 'Milk', depositEnabled: true },
    (db) => {
      db.category.findUnique.mockResolvedValue({ id: 2, brandId: 1, name: 'Milk' });
      db.category.update.mockResolvedValue({
        id: 2,
        brandId: 1,
        name: 'Milk',
        depositEnabled: true,
      });
    },
  ],
  [
    'a renamed category keeps the old name',
    { method: 'put', path: '/categories/2', data: { name: 'Fresh Milk' } },
    { ...nandini, action: 'category.updated', target: 'Fresh Milk', oldName: 'Milk' },
    (db) => {
      db.category.findUnique.mockResolvedValue({ id: 2, brandId: 1, name: 'Milk' });
      db.category.update.mockResolvedValue({
        id: 2,
        brandId: 1,
        name: 'Fresh Milk',
        depositEnabled: false,
      });
    },
  ],
  [
    'a deleted category',
    { method: 'delete', path: '/categories/2' },
    { ...nandini, action: 'category.deleted', target: 'Milk' },
    (db) => {
      db.category.findUnique.mockResolvedValue({ id: 2, brandId: 1, name: 'Milk' });
    },
  ],
  [
    'a new route',
    { method: 'post', path: '/routes', data: { brandId: 1, routeNumber: 'R9' }, status: 201 },
    { ...nandini, action: 'route.created', target: 'R9' },
    (db) => db.route.create.mockResolvedValue({ id: 9, brandId: 1, routeNumber: 'R9' }),
  ],
  [
    'a changed route',
    { method: 'put', path: '/routes/9', data: { isActive: false } },
    { ...nandini, action: 'route.updated', target: 'R9', isActive: false, changed: 'isActive' },
    (db) => {
      db.route.findUnique.mockResolvedValue({ id: 9, brandId: 1, routeNumber: 'R9' });
      db.route.update.mockResolvedValue({ id: 9, brandId: 1, routeNumber: 'R9', isActive: false });
    },
  ],
  [
    'a deleted route',
    { method: 'delete', path: '/routes/9' },
    { ...nandini, action: 'route.deleted', target: 'R9' },
    (db) => {
      db.route.findUnique.mockResolvedValue({ id: 9, brandId: 1, routeNumber: 'R9' });
    },
  ],
  [
    'a salesperson changing their own password',
    {
      as: 'salesman',
      method: 'post',
      path: '/auth/change-password',
      data: { currentPassword: 'old-secret', newPassword: 'new-secret-1' },
    },
    { ...kumar, action: 'salesperson.passwordChanged', role: 'salesman' },
    (db) =>
      db.salesperson.findUnique.mockResolvedValue({ id: 7, name: 'Kumar', passwordHash: 'hashed' }),
  ],
  [
    'an admin changing their own password',
    {
      method: 'post',
      path: '/auth/change-password',
      data: { currentPassword: 'old-secret', newPassword: 'new-secret-1' },
    },
    { ...boss, action: 'adminUser.passwordChanged', target: 'boss', targetRole: 'admin' },
    (db) =>
      db.adminUser.findUnique.mockResolvedValue({
        id: 1,
        username: 'boss',
        role: 'admin',
        passwordHash: 'hashed',
      }),
  ],
  [
    'MFA turned off',
    {
      as: 'superadmin',
      method: 'post',
      path: '/admin-users/mfa/disable',
      data: { password: 'old-secret' },
    },
    { action: 'adminUser.mfaDisabled', target: 'boss', targetRole: 'superadmin' },
    (db) =>
      db.adminUser.findUnique.mockResolvedValue({
        id: 1,
        username: 'boss',
        role: 'superadmin',
        passwordHash: 'hashed',
      }),
  ],
  [
    'the edit PIN changed, without the PIN',
    {
      as: 'superadmin',
      method: 'put',
      path: '/pin/update',
      data: { currentPin: '123456', newPin: '654321' },
    },
    { user: 'boss', role: 'superadmin', action: 'pin.editPinChanged' },
    (db) => db.appSettings.findUnique.mockResolvedValue({ value: 'hashed' }),
  ],
  [
    'the P&L PIN changed, without the PIN',
    {
      as: 'superadmin',
      method: 'put',
      path: '/pin/update-pl',
      data: { currentPin: '123456', newPin: '654321' },
    },
    { user: 'boss', role: 'superadmin', action: 'pin.plPinChanged' },
    (db) => db.appSettings.findUnique.mockResolvedValue({ value: 'hashed' }),
  ],
  [
    'the P&L PIN check switched off',
    {
      as: 'superadmin',
      method: 'put',
      path: '/pin/settings',
      data: { currentPin: '123456', plPinEnabled: false },
    },
    { user: 'boss', role: 'superadmin', action: 'pin.settingsChanged', plPinEnabled: false },
    (db) => db.appSettings.findUnique.mockResolvedValue({ value: 'hashed' }),
  ],
  [
    'a deleted salesperson keeps the name',
    { method: 'delete', path: '/salespeople/7' },
    { action: 'salesperson.deleted', salespersonId: 7, salesperson: 'Gone' },
    (db) => {
      for (const model of ['stockDispatch', 'salespersonBalance', 'salespersonPayment'])
        db[model].count.mockResolvedValue(0);
      db.salesperson.delete.mockResolvedValue({ id: 7, name: 'Gone' });
    },
  ],
  [
    'an admin user role change lists what changed, not the password',
    {
      as: 'superadmin',
      method: 'put',
      path: '/admin-users/9',
      data: { role: 'admin', password: 'New-secret-1' },
    },
    { role: 'superadmin', action: 'adminUser.updated', target: 'asha', targetRole: 'admin' },
    (db) =>
      db.adminUser.update.mockResolvedValue({
        id: 9,
        username: 'asha',
        role: 'admin',
        isActive: true,
      }),
  ],
  [
    'a new admin user',
    {
      as: 'superadmin',
      method: 'post',
      path: '/admin-users',
      data: { username: 'asha', password: 'New-secret-1', role: 'accountant' },
      status: 201,
    },
    { action: 'adminUser.created', target: 'asha', targetRole: 'accountant' },
    (db) => {
      db.adminUser.findFirst.mockResolvedValue(null);
      db.adminUser.create.mockResolvedValue({ id: 9, username: 'asha', role: 'accountant' });
    },
  ],
  [
    'a deleted admin user',
    { as: 'superadmin', method: 'delete', path: '/admin-users/9' },
    { action: 'adminUser.deleted', target: 'boss', targetRole: 'admin' },
  ],
  [
    'a locked account unlocked',
    { as: 'superadmin', method: 'put', path: '/admin-users/9/unlock' },
    { action: 'adminUser.unlocked', target: 'boss' },
    (db) =>
      db.adminUser.findUnique.mockResolvedValue({
        id: 9,
        username: 'boss',
        role: 'admin',
        lockedAt: new Date(),
      }),
  ],
  [
    'MFA no longer required',
    {
      as: 'superadmin',
      method: 'put',
      path: '/admin-users/9/mfa-required',
      data: { required: false },
    },
    { action: 'adminUser.mfaNotRequired', target: 'boss' },
  ],
  [
    'a deposit top-up deleted',
    { as: 'superadmin', method: 'delete', path: '/dairy-deposit-topups/2' },
    { ...nandini, action: 'depositTopUp.deleted', oldAmount: 80, businessDate: PAST },
    (db) =>
      db.dairyDepositTopUp.findUnique.mockResolvedValue({
        id: 2,
        brandId: 1,
        amount: '80',
        topUpDate: new Date(PAST),
      }),
  ],
];

test.describe('audit lines', () => {
  test.beforeEach(() => {
    ctx.mockPrisma.stockDispatch.findUnique.mockResolvedValue(dispatch());
    ctx.mockPrisma.stockDispatch.update.mockResolvedValue(dispatch());
  });

  for (const [title, { as = 'admin', ...req }, expected, mocks] of CASES) {
    test(title, async ({ request }) => {
      mocks?.(ctx.mockPrisma);
      const token = {
        admin: makeAuthToken,
        superadmin: makeSuperAdminToken,
        dispatcher: makeDispatcherToken,
        salesman: () => makeSalesmanToken(7),
      }[as]();
      const [line] = await auditLines(request, { token, ...req });
      expect(line).toMatchObject(expected);
      expect(JSON.stringify(line)).not.toMatch(/secret|123456|654321|hashed/);
    });
  }

  test('the edit form sends both prices: only the one that changed is logged', async ({
    request,
  }) => {
    ctx.mockPrisma.productCostPrice.findFirst.mockResolvedValue({ costPrice: '22' });
    ctx.mockPrisma.productSellingPrice.findFirst.mockResolvedValue({ sellingPrice: '24' });
    ctx.mockPrisma.product.update.mockResolvedValue({
      id: 1,
      brandId: 1,
      name: 'Curd',
      isActive: true,
    });
    const [line] = await auditLines(request, {
      token: makeAuthToken(),
      method: 'put',
      path: '/products/1',
      data: { costPrice: 22, sellingPrice: 26 },
    });
    expect(line).toMatchObject({ oldSellingPrice: 24, newSellingPrice: 26 });
    expect(line).not.toHaveProperty('newCostPrice');
  });

  test('a default salesman price is logged only when it changed', async ({ request }) => {
    const db = ctx.mockPrisma;
    db.salesperson.findMany.mockResolvedValue([]);
    db.product.findMany.mockResolvedValue([
      { id: 1, name: 'Curd', salespersonDefaultPrice: '30', brand: { name: 'Nandini' } },
      { id: 2, name: 'Milk', salespersonDefaultPrice: '25', brand: { name: 'Nandini' } },
    ]);
    const lines = await auditLines(request, {
      token: makeAuthToken(),
      method: 'patch',
      path: '/products/salesperson-global',
      count: 2,
      data: {
        products: [
          { productId: 1, isEnabled: true, defaultPrice: 32 },
          { productId: 2, isEnabled: true, defaultPrice: 25 },
        ],
      },
    });
    expect(lines[0]).toMatchObject({ product: 'Curd', oldPrice: 30, newPrice: 32 });
    expect(lines[1]).not.toHaveProperty('newPrice');
  });

  for (const path of ['/salesperson-payments/5', '/dairy-payments/5']) {
    test(`${path}: changing a dues top-up is marked as one, a payment is not`, async ({
      request,
    }) => {
      const db = ctx.mockPrisma;
      const record = path.startsWith('/dairy') ? db.dairyPayment : db.salespersonPayment;
      const run = async (method, data) =>
        (await auditLines(request, { token: makeSuperAdminToken(), method, path, data }))[0];
      const edit = { paymentDate: PAST, amount: 4000 };
      for (const [isTopUp, logged] of [
        [true, true],
        [false, undefined],
      ]) {
        record.findUnique.mockResolvedValue({ ...payment, isTopUp });
        record.update.mockResolvedValue({ ...payment, isTopUp });
        expect((await run('put', edit)).isTopUp).toBe(logged);
        expect((await run('delete')).isTopUp).toBe(logged);
      }
    });
  }

  test('a product change without prices logs no prices', async ({ request }) => {
    ctx.mockPrisma.product.update.mockResolvedValue({
      id: 1,
      brandId: 1,
      name: 'Curd',
      isActive: true,
    });
    const [line] = await auditLines(request, {
      token: makeAuthToken(),
      method: 'put',
      path: '/products/1',
      data: { name: 'Curd' },
    });
    expect(line).toMatchObject({ action: 'product.updated', product: 'Curd' });
    expect(Object.keys(line).filter((key) => key.includes('Price'))).toEqual([]);
  });

  test('a salesman submitting is named as the actor', async ({ request }) => {
    const [line] = await auditLines(request, {
      token: makeSalesmanToken(7),
      method: 'patch',
      path: '/dispatches/4/submit',
    });
    expect(line).toMatchObject({
      action: 'dispatch.submitted',
      user: 'Kumar',
      role: 'salesman',
      newAmount: 900,
    });
  });

  test('a bulk change writes one line per salesperson and looks the actor up once', async ({
    request,
  }) => {
    ctx.mockPrisma.salesperson.findMany.mockResolvedValue([
      { id: 7, name: 'Kumar' },
      { id: 8, name: 'Anil' },
    ]);
    let actorLookups = 0;
    ctx.mockPrisma.adminUser.findUnique.mockImplementation(async () => {
      actorLookups += 1;
      return { username: 'boss' };
    });
    const lines = await auditLines(request, {
      token: makeAuthToken(),
      method: 'post',
      path: '/salesperson-payments/bulk-topup',
      status: 201,
      count: 2,
      data: {
        paymentDate: TODAY,
        entries: [
          { salespersonId: 7, amount: 10 },
          { salespersonId: 8, amount: 20 },
        ],
      },
    });
    expect(lines.map((l) => [l.action, l.salespersonId, l.newAmount])).toEqual([
      ['collection.toppedUp', 7, 10],
      ['collection.toppedUp', 8, 20],
    ]);
    // Once for createdBy, once for both audit lines.
    expect(actorLookups).toBe(2);
  });

  test('a ledger reset writes one named line per salesperson', async ({ request }) => {
    ctx.mockPrisma.salesperson.findMany.mockResolvedValue([
      { id: 7, name: 'Kumar' },
      { id: 8, name: 'Anil' },
    ]);
    for (const model of ['salespersonPayment', 'stockDispatch', 'salespersonBalance']) {
      ctx.mockPrisma[model].deleteMany.mockResolvedValue({ count: 1 });
    }
    const lines = await auditLines(request, {
      token: makeSuperAdminToken(),
      method: 'post',
      path: '/salespeople/reset-ledger',
      count: 2,
      data: { salespersonIds: [7, 8] },
    });
    expect(lines.map((l) => [l.action, l.salesperson])).toEqual([
      ['ledger.reset', 'Kumar'],
      ['ledger.reset', 'Anil'],
    ]);
  });

  test('a failed name lookup still writes the line, with ids', async ({ request }) => {
    ctx.mockPrisma.salesperson.findUnique.mockRejectedValue(new Error('db down'));
    const [line] = await auditLines(request, {
      token: makeAuthToken(),
      method: 'delete',
      path: '/salesperson-payments/5',
    });
    expect(line).toMatchObject({
      action: 'collection.deleted',
      salespersonId: 7,
      salesperson: undefined,
      oldAmount: 5000,
    });
  });

  test('MFA turned on is logged, by the owner and at a forced first sign-in', async ({
    request,
  }) => {
    const secret = otplib.generateSecret();
    const me = {
      id: 1,
      username: 'boss',
      role: 'superadmin',
      isActive: true,
      mfaRequired: true,
      mfaEnabled: false,
      mfaSecret: mfaCrypto.encrypt(secret),
    };
    ctx.mockPrisma.adminUser.findUnique.mockResolvedValue(me);
    ctx.mockPrisma.adminUser.update.mockResolvedValue(me);
    const code = await otplib.generate({ secret });
    const mfaToken = jwt.sign({ adminUserId: 1, mfaPending: true }, process.env.JWT_SECRET, {
      expiresIn: '5m',
    });
    const expected = {
      action: 'adminUser.mfaEnabled',
      user: 'boss',
      role: 'superadmin',
      userId: 1,
      target: 'boss',
    };

    const [own] = await auditLines(request, {
      token: makeSuperAdminToken(),
      method: 'post',
      path: '/admin-users/mfa/confirm',
      data: { code },
    });
    expect(own).toMatchObject(expected);
    const [forced] = await auditLines(request, {
      token: '',
      method: 'post',
      path: '/auth/mfa/confirm-required',
      data: { mfaToken, code },
    });
    expect(forced).toMatchObject(expected);
  });

  test('a refused change writes no audit line', async ({ request }) => {
    await auditLines(request, {
      token: makeSalesmanToken(7),
      method: 'delete',
      path: '/salesperson-payments/5',
      status: 403,
      count: 0,
    });
  });
});
