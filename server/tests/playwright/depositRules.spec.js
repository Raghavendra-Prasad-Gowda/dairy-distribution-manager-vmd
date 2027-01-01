'use strict';

/**
 * services/depositRules.js — single source of truth for deposit qualification
 * and line-amount math. Pure functions, tested directly (no HTTP needed).
 */

const { test, expect } = require('@playwright/test');
const {
  qualifiesForDeposit,
  calculateLineDeposit,
  depositActiveOn,
  depositHistory,
  depositRateOn,
  rateHistory,
} = require('../../services/depositRules');

const BRAND = { depositEnabled: true, depositPerLitre: 0.2 };
const PRODUCT = {
  unitType: 'ml',
  unitSize: 500,
  containerType: 'crate',
  depositEnabled: true,
  category: 'Milk',
};
const ENABLED_CATS = new Map([['Milk', { depositEnabled: true }]]);

test.describe('qualifiesForDeposit', () => {
  test('qualifies a crate ml product in an enabled category', () => {
    expect(qualifiesForDeposit(PRODUCT, BRAND, ENABLED_CATS)).toBe(true);
  });

  test('qualifies a crate gram product too', () => {
    expect(qualifiesForDeposit({ ...PRODUCT, unitType: 'gram' }, BRAND, ENABLED_CATS)).toBe(true);
  });

  test('disqualifies when the brand has deposit disabled', () => {
    expect(qualifiesForDeposit(PRODUCT, { ...BRAND, depositEnabled: false }, ENABLED_CATS)).toBe(
      false
    );
  });

  test('disqualifies when brand is missing entirely', () => {
    expect(qualifiesForDeposit(PRODUCT, null, ENABLED_CATS)).toBe(false);
  });

  test('disqualifies when depositPerLitre is zero', () => {
    expect(qualifiesForDeposit(PRODUCT, { ...BRAND, depositPerLitre: 0 }, ENABLED_CATS)).toBe(
      false
    );
  });

  test('disqualifies when depositPerLitre is missing (defaults to 0)', () => {
    expect(qualifiesForDeposit(PRODUCT, { depositEnabled: true }, ENABLED_CATS)).toBe(false);
  });

  test('disqualifies when the product has deposit disabled', () => {
    expect(qualifiesForDeposit({ ...PRODUCT, depositEnabled: false }, BRAND, ENABLED_CATS)).toBe(
      false
    );
  });

  test('disqualifies when the product is missing entirely', () => {
    expect(qualifiesForDeposit(null, BRAND, ENABLED_CATS)).toBe(false);
  });

  test('disqualifies a piece-type product (neither ml nor gram)', () => {
    expect(qualifiesForDeposit({ ...PRODUCT, unitType: 'piece' }, BRAND, ENABLED_CATS)).toBe(false);
  });

  test('disqualifies a non-crate container', () => {
    expect(qualifiesForDeposit({ ...PRODUCT, containerType: 'pouch' }, BRAND, ENABLED_CATS)).toBe(
      false
    );
  });

  test('disqualifies when unitSize is missing', () => {
    expect(qualifiesForDeposit({ ...PRODUCT, unitSize: null }, BRAND, ENABLED_CATS)).toBe(false);
  });

  test('disqualifies when the category is not in the enabled set', () => {
    expect(qualifiesForDeposit(PRODUCT, BRAND, new Map([['Curd', { depositEnabled: true }]]))).toBe(
      false
    );
  });

  test('disqualifies when the product has no category', () => {
    expect(qualifiesForDeposit({ ...PRODUCT, category: null }, BRAND, ENABLED_CATS)).toBe(false);
  });
});

test.describe('deposit history', () => {
  const on = { depositEnabled: true, depositPeriods: null };
  const apply = (row, enabled, today) => ({
    ...row,
    depositEnabled: enabled,
    ...depositHistory(row, enabled, today),
  });

  test('switching off keeps every earlier day', () => {
    const off = apply(on, false, '2026-12-10');
    expect(depositActiveOn(off, '2020-01-01')).toBe(true);
    expect(depositActiveOn(off, '2026-12-09')).toBe(true);
    expect(depositActiveOn(off, '2026-12-10')).toBe(false);
  });

  test('off and on again the same day changes nothing', () => {
    const again = apply(apply(on, false, '2026-12-10'), true, '2026-12-10');
    expect(again.depositPeriods).toEqual([{ from: null, to: null }]);
  });

  test('only the days it was off are left out', () => {
    const again = apply(apply(on, false, '2026-12-10'), true, '2026-12-15');
    expect(depositActiveOn(again, '2026-12-09')).toBe(true);
    expect(depositActiveOn(again, '2026-12-12')).toBe(false);
    expect(depositActiveOn(again, '2026-12-15')).toBe(true);
  });

  test('a first switch-on starts today, and undoing it the same day leaves no history', () => {
    const first = apply({ depositEnabled: false }, true, '2026-12-10');
    expect(depositActiveOn(first, '2026-12-09')).toBe(false);
    expect(depositActiveOn(first, '2026-12-10')).toBe(true);
    expect(apply(first, false, '2026-12-10').depositPeriods).toEqual([]);
  });

  test('saving without changing the switch records nothing', () => {
    expect(depositHistory(on, true)).toEqual({});
    expect(depositHistory(on, undefined)).toEqual({});
  });

  for (const level of ['brand', 'category', 'product']) {
    test(`reads the ${level} switch as it stood on the receipt date`, () => {
      const row = { depositEnabled: false, depositPeriods: [{ from: null, to: '2026-12-10' }] };
      const brand = level === 'brand' ? { ...BRAND, ...row } : BRAND;
      const product = level === 'product' ? { ...PRODUCT, ...row } : PRODUCT;
      const categories = level === 'category' ? new Map([['Milk', row]]) : ENABLED_CATS;
      expect(qualifiesForDeposit(product, brand, categories, new Date('2026-12-09'))).toBe(true);
      expect(qualifiesForDeposit(product, brand, categories, new Date('2026-12-10'))).toBe(false);
    });
  }
});

test.describe('deposit rate history', () => {
  const apply = (brand, rate, today) => ({
    ...brand,
    depositPerLitre: rate,
    ...rateHistory(brand, rate, today),
  });

  test('a new rate starts today and earlier days keep theirs', () => {
    const changed = apply(BRAND, 0.3, '2026-12-10');
    expect(depositRateOn(changed, new Date('2026-12-09'))).toBe(0.2);
    expect(depositRateOn(changed, new Date('2026-12-10'))).toBe(0.3);
  });

  test('a second change the same day replaces the first, and reverting leaves only the old rate', () => {
    const twice = apply(apply(BRAND, 0.3, '2026-12-10'), 0.4, '2026-12-10');
    expect(twice.depositRates).toEqual([
      { from: null, rate: 0.2 },
      { from: '2026-12-10', rate: 0.4 },
    ]);
    expect(apply(twice, 0.2, '2026-12-10').depositRates).toEqual([{ from: null, rate: 0.2 }]);
  });

  test('saving the same or no rate records nothing', () => {
    expect(rateHistory(BRAND, 0.2)).toEqual({});
    expect(rateHistory(BRAND, undefined)).toEqual({});
  });
});

test.describe('calculateLineDeposit', () => {
  test('computes quantity × litres × rate, rounded to paisa', () => {
    // 1000 units × 0.5L × 0.20/L = 100
    expect(calculateLineDeposit(1000, 500, 0.2)).toBe(100);
  });

  test('rounds to 2 decimal places', () => {
    expect(calculateLineDeposit(3, 333, 0.2)).toBeCloseTo(0.2, 2);
  });
});
