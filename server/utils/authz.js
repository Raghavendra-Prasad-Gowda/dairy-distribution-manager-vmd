'use strict';

const AppError = require('./AppError');
const { getIndiaDateStr } = require('./dateUtils');

// Admin tier = everyone who may use the back-office screens. The accountant is in
// it (finance work: stock, payments, reports, bills) but is NOT a "full" admin:
// FULL_ADMIN_ROLES is the narrower set for Profit & Loss, product edit and price
// edit, which an accountant must never reach.
const FULL_ADMIN_ROLES = ['admin', 'superadmin'];
const ADMIN_ROLES = [...FULL_ADMIN_ROLES, 'accountant'];

/**
 * Defense-in-depth role assertion for use INSIDE controllers.
 *
 * Every admin route already mounts behind the `requireAdmin`/`requireSuperAdmin`
 * middleware in app.js; this is the belt-and-suspenders check so a controller
 * still refuses if that middleware is ever moved or misconfigured. Replaces the
 * three competing idioms (inline `role !== 'admin' && role !== 'superadmin'`
 * throws, an `assertAdmin` helper, and an `ADMIN_TIER` Set) with one helper.
 *
 * @param {import('express').Request} req
 * @param {...string} roles Allowed roles (defaults to admin + superadmin).
 */
function assertRole(req, ...roles) {
  const allowed = roles.length ? roles : ADMIN_ROLES;
  if (!allowed.includes(req.user?.role)) {
    throw new AppError('Admin access required', 403);
  }
}

/** Shorthand for the common admin-tier gate (admin, superadmin, accountant). */
function assertAdmin(req) {
  assertRole(req, ...ADMIN_ROLES);
}

/** Admin/superadmin only — refuses the accountant (P&L, product edit, price edit). */
function assertFullAdmin(req) {
  assertRole(req, ...FULL_ADMIN_ROLES);
}

/**
 * Accountant day-lock: an accountant may only act on TODAY (IST). Any other date is
 * locked to them (past dates lock automatically at 11:59 PM IST); only admin/superadmin
 * retain access. No-op for every other role.
 */
function assertAccountantToday(req, dateStr, message) {
  if (req.user?.role === 'accountant' && dateStr !== getIndiaDateStr()) {
    throw new AppError(message, 403);
  }
}

module.exports = { assertRole, assertAdmin, assertFullAdmin, assertAccountantToday, ADMIN_ROLES, FULL_ADMIN_ROLES };
