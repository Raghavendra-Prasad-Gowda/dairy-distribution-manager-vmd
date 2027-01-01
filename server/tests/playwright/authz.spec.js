'use strict';

/**
 * utils/authz.js — role assertion helpers.
 * Unit-level (no HTTP round trip needed): assertRole/assertAdmin are pure
 * functions over a plain req.user object.
 */

const { test, expect } = require('@playwright/test');
const {
  assertRole,
  assertAdmin,
  assertFullAdmin,
  ADMIN_ROLES,
  FULL_ADMIN_ROLES,
} = require('../../utils/authz');

test.describe('assertRole', () => {
  test('does not throw when req.user.role is in the allowed list', () => {
    expect(() => assertRole({ user: { role: 'dispatcher' } }, 'admin', 'dispatcher')).not.toThrow();
  });

  test('throws AppError(403) when req.user.role is not in the allowed list', () => {
    expect(() => assertRole({ user: { role: 'salesman' } }, 'admin', 'dispatcher')).toThrow(
      /Admin access required/
    );
  });

  test('falls back to ADMIN_ROLES when called with no explicit roles', () => {
    // No roles passed → `roles.length` is 0 → uses the ADMIN_ROLES default.
    expect(() => assertRole({ user: { role: 'admin' } })).not.toThrow();
    expect(() => assertRole({ user: { role: 'superadmin' } })).not.toThrow();
    expect(() => assertRole({ user: { role: 'accountant' } })).not.toThrow();
    expect(() => assertRole({ user: { role: 'salesman' } })).toThrow(/Admin access required/);
  });
});

test.describe('assertAdmin', () => {
  test('allows admin, superadmin and accountant', () => {
    expect(() => assertAdmin({ user: { role: 'admin' } })).not.toThrow();
    expect(() => assertAdmin({ user: { role: 'superadmin' } })).not.toThrow();
    expect(() => assertAdmin({ user: { role: 'accountant' } })).not.toThrow();
  });

  test('rejects every other role', () => {
    expect(() => assertAdmin({ user: { role: 'dispatcher' } })).toThrow();
    expect(() => assertAdmin({ user: { role: 'salesman' } })).toThrow();
    expect(() => assertAdmin({ user: {} })).toThrow();
  });

  test('ADMIN_ROLES is exactly ["admin", "superadmin", "accountant"]', () => {
    expect(ADMIN_ROLES).toEqual(['admin', 'superadmin', 'accountant']);
  });
});

test.describe('assertFullAdmin', () => {
  test('allows admin and superadmin only — never the accountant', () => {
    expect(() => assertFullAdmin({ user: { role: 'admin' } })).not.toThrow();
    expect(() => assertFullAdmin({ user: { role: 'superadmin' } })).not.toThrow();
    expect(() => assertFullAdmin({ user: { role: 'accountant' } })).toThrow(
      /Admin access required/
    );
    expect(() => assertFullAdmin({ user: { role: 'dispatcher' } })).toThrow();
    expect(() => assertFullAdmin({ user: { role: 'salesman' } })).toThrow();
    expect(() => assertFullAdmin({ user: {} })).toThrow();
  });

  test('FULL_ADMIN_ROLES is exactly ["admin", "superadmin"]', () => {
    expect(FULL_ADMIN_ROLES).toEqual(['admin', 'superadmin']);
  });
});
