'use strict';

const { test, expect } = require('@playwright/test');
const { riskOf, priceMismatches, salesmanPriceMismatches } = require('../../utils/riskAlerts');
const { buildRiskCard } = require('../../utils/errorAlerts');
const prisma = require('../../lib/prisma');

const TODAY = '2026-12-31';
const risk = (action, details = {}) => riskOf(action, details, TODAY);
const paid = { oldAmount: 100, newAmount: 100, businessDate: TODAY, previousDate: TODAY };
const stock = { oldAmount: 1000, newAmount: 900, businessDate: TODAY };

test('payment deletes, top-ups and PIN changes are flagged', () => {
  expect(risk('dairyPayment.deleted')).toBe('Dairy payment deleted');
  expect(risk('dairyPayment.deleted', { isTopUp: true })).toBe('Top-up (old dues) deleted');
  expect(risk('dairyPayment.toppedUp')).toBe('Top-up (old dues) added');
  expect(risk('pin.editPinChanged')).toBeTruthy();
  expect(risk('pin.plPinChanged')).toBeTruthy();
  expect(risk('pin.settingsChanged', { plPinEnabled: false })).toBeTruthy();
  expect(risk('pin.settingsChanged', { plPinEnabled: true })).toBeNull();
});

test('a payment edit is flagged for amount, date or top-up, not for notes', () => {
  expect(risk('dairyPayment.updated', paid)).toBeNull();
  expect(risk('dairyPayment.updated', { ...paid, newAmount: 50 })).toBe(
    'Dairy payment amount changed'
  );
  expect(risk('dairyPayment.updated', { ...paid, previousDate: '2026-12-30' })).toBe(
    'Dairy payment date changed'
  );
  expect(risk('dairyPayment.updated', { ...paid, isTopUp: true })).toBe('Top-up (old dues) edited');
});

test('stock is flagged when wiped, more than halved or changed before yesterday', () => {
  expect(risk('stockReceipt.saved', stock)).toBeNull();
  expect(risk('stockReceipt.saved', { ...stock, oldAmount: 0 })).toBeNull();
  expect(risk('stockReceipt.saved', { ...stock, newAmount: 0 })).toBe('Saved stock receipt wiped');
  expect(risk('stockReceipt.saved', { ...stock, newAmount: 499 })).toBe(
    'Stock receipt value more than halved'
  );
  expect(risk('stockReceipt.saved', { ...stock, businessDate: '2026-12-30' })).toBeNull();
  expect(risk('stockReceipt.saved', { ...stock, businessDate: '2026-12-29' })).toBe(
    'Stock changed for an older date'
  );
  expect(
    risk('stockReceipt.saved', { ...stock, businessDate: '2026-12-29', newAmount: 1000 })
  ).toBeNull();
});

test('only a cost price change flags a product, and everyday actions are quiet', () => {
  expect(risk('product.updated', { newCostPrice: 24 })).toBe('Product cost price changed');
  expect(risk('product.updated', { newSellingPrice: 30 })).toBeNull();
  expect(risk('dairyPayment.created')).toBeNull();
});

test('price differences use the price on that date, else the current one', async () => {
  const original = { product: prisma.product.findMany, history: prisma.productCostPrice.findMany };
  prisma.product.findMany = async () => [
    { id: 1, name: 'Milk', costPrice: 26 },
    { id: 2, name: 'Curd', costPrice: 30 },
  ];
  prisma.productCostPrice.findMany = async () => [{ productId: 1, costPrice: 24 }];
  try {
    const items = [
      { productId: 1, unitPrice: 24 },
      { productId: 2, unitPrice: 10 },
    ];
    expect(await priceMismatches(items, TODAY)).toEqual(['Curd: saved at ₹10, cost price ₹30']);
  } finally {
    prisma.product.findMany = original.product;
    prisma.productCostPrice.findMany = original.history;
  }
});

test('the card shows who, what and the amounts, and escapes Slack markup', () => {
  const card = JSON.stringify(
    buildRiskCard('Dairy payment amount changed', {
      user: '<!channel>',
      role: 'admin',
      brand: 'Nandini',
      businessDate: TODAY,
      previousDate: TODAY,
      oldAmount: 50000,
      newAmount: 5000,
      recordedBy: 'ravi',
    })
  );
  expect(card).toContain('₹50,000 → ₹5,000');
  expect(card).toContain('Nandini');
  expect(card).not.toContain('<!channel>');
  expect(card).not.toContain('Previous date');
});

test('salesman money and stock removals are flagged, normal work is not', () => {
  expect(risk('collection.deleted')).toBe('Salesman collection deleted');
  expect(risk('collection.updated', { ...paid, newAmount: 1 })).toBe(
    'Salesman collection amount changed'
  );
  expect(risk('collection.updated', paid)).toBeNull();
  expect(risk('collection.toppedUp')).toBeTruthy();
  expect(risk('ledger.reset')).toBeTruthy();
  expect(risk('bill.deleted')).toBe('Bill deleted');
  expect(risk('dispatch.deleted', { oldAmount: 10 })).toBeTruthy();
  expect(risk('dispatch.deleted', { oldAmount: 0 })).toBeNull();
  expect(risk('dispatch.cleared', { oldAmount: 10, newAmount: 0 })).toBeTruthy();
  expect(risk('dispatch.saved', { oldAmount: 100, newAmount: 49 })).toBeTruthy();
  expect(risk('dispatch.saved', { oldAmount: 100, newAmount: 60 })).toBeNull();
  expect(risk('dispatch.saved', { newAmount: 60 })).toBeNull();
  expect(risk('collection.created')).toBeNull();
});

test('a salesman price is accepted when it is theirs, the default, or already saved', async () => {
  const original = { product: prisma.product.findMany, history: prisma.salespersonPrice.findMany };
  prisma.product.findMany = async () =>
    [1, 2, 3].map((id) => ({ id, name: `P${id}`, salespersonDefaultPrice: 30 }));
  prisma.salespersonPrice.findMany = async () => [{ productId: 1, sellingPrice: 28 }];
  try {
    const items = [
      { productId: 1, unitPrice: 28 },
      { productId: 2, unitPrice: 30 },
      { productId: 3, unitPrice: 5 },
    ];
    expect(await salesmanPriceMismatches(9, items, TODAY)).toEqual([
      'P3: saved at ₹5, their price ₹30',
    ]);
    expect(
      await salesmanPriceMismatches(9, items, TODAY, [{ productId: 3, unitPrice: 5 }])
    ).toEqual([]);
  } finally {
    prisma.product.findMany = original.product;
    prisma.salespersonPrice.findMany = original.history;
  }
});

test('account, price, deposit and unlock changes are flagged', () => {
  for (const action of [
    'adminUser.created',
    'adminUser.updated',
    'adminUser.deleted',
    'adminUser.passwordChanged',
    'adminUser.unlocked',
    'adminUser.mfaDisabled',
    'adminUser.mfaNotRequired',
    'salespersonPrices.updated',
    'salespersonPrices.copied',
    'salespersonPrices.bulkUpdated',
    'product.salespersonAccessUpdated',
    'salesperson.productAccessUpdated',
    'depositTopUp.created',
    'depositTopUp.deleted',
    'dairyPayment.unlocked',
    'stockReceipt.unlocked',
    'collection.unlocked',
    'collection.unlockedAll',
    'dispatchDay.unfinalized',
  ])
    expect(risk(action), action).toBeTruthy();
  expect(risk('adminUser.mfaEnabled')).toBeNull();
  expect(risk('collection.locked')).toBeNull();
});

test('deposit and reopening rules ignore routine changes', () => {
  expect(risk('brand.updated', { changed: 'depositPerLitre' })).toBeTruthy();
  expect(risk('brand.updated', { changed: 'name' })).toBeNull();
  expect(risk('category.updated', { depositChanged: true })).toBeTruthy();
  expect(risk('category.updated', { depositChanged: false })).toBeNull();
  expect(risk('product.updated', { depositChanged: true })).toBe('Product deposit setting changed');
  expect(risk('dispatch.unlocked', { businessDate: '2026-12-30' })).toBeTruthy();
  expect(risk('dispatch.unlocked', { businessDate: TODAY })).toBeNull();
  expect(risk('dispatch.opened', { businessDate: TODAY })).toBeNull();
  expect(risk('product.salespersonPricesCleared', { count: 0 })).toBeNull();
});

test('account and price details appear on the card', () => {
  const card = JSON.stringify(
    buildRiskCard('Admin user changed', {
      user: 'a',
      role: 'superadmin',
      target: 'ravi',
      targetRole: 'admin',
      changed: 'role',
      isActive: false,
      priceChanges: ['Milk: ₹28 → ₹2'],
    })
  );
  expect(card).toContain('ravi (admin)');
  expect(card).toContain('Milk: ₹28 → ₹2');
  expect(card).not.toContain('undefined');
});
