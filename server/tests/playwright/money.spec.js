'use strict';

const { test, expect } = require('@playwright/test');
const money = require('../../utils/money');

test.describe('money arithmetic', () => {
  test('has no binary floating point drift', () => {
    expect(money.add(0.1, 0.2)).toBe(0.3);
    expect(money.subtract(1, 0.9)).toBe(0.1);
    expect(money.multiply(3, '1.1')).toBe(3.3);
    expect(money.sumBy([{ a: 0.7 }, { a: 0.1 }], (r) => r.a)).toBe(0.8);
  });

  test('treats a missing value as 0 and rounds half a paisa up', () => {
    expect(money.add(null, undefined, '2.50')).toBe(2.5);
    expect(money.round(1.005)).toBe(1.01);
    expect(money.round(1.23456, 3)).toBe(1.235);
  });
});
