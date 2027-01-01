'use strict';

/**
 * Audit trail: one structured log line per business change (who, what, business date, old and new amounts),
 * shipped to Grafana Loki by config/lokiTransport.js.
 */

const prisma = require('../lib/prisma');
const logger = require('../config/logger');
const { AUDIT_MESSAGE } = require('../config/lokiTransport');
const { getIndiaDateStr } = require('./dateUtils');
const { alertRisk } = require('./errorAlerts');
const { riskOf } = require('./riskAlerts');
const { refreshDailyTotals } = require('../services/dailyTotals');

/** A failed lookup must not lose the audit line: it is then written with ids only. */
async function lookup(model, id, field) {
  if (id === undefined || id === null) return undefined;
  try {
    const row = await prisma[model].findUnique({ where: { id }, select: { [field]: true } });
    return row?.[field];
  } catch {
    return undefined;
  }
}

/**
 * Fire-and-forget, never throws: call it as `void audit(req, 'collection.updated', {...})` once the change is saved.
 *
 * @param {import('express').Request} req
 * @param {string} action   `<record>.<verb>`, e.g. 'collection.deleted'.
 * @param {object} details  Fields to log. `brandId` and `salespersonId` also log
 *   their names, unless `brand` or `salesperson` is given; `businessDate` and
 *   `previousDate` (YYYY-MM-DD) also set `pastDay`: whether the change touched a day before today (IST).
 */
async function audit(req, action, details = {}) {
  refreshDailyTotals();
  const { id: userId, role, adminUserId, salespersonId: ownId } = req.user ?? {};
  const dates = [details.businessDate, details.previousDate].filter(Boolean);
  const today = getIndiaDateStr();

  // Kept on the request: a bulk change writes many lines for the same person.
  req.auditUser ??=
    role === 'salesman'
      ? lookup('salesperson', ownId, 'name')
      : lookup('adminUser', adminUserId, 'username');

  const [user, brand, salesperson] = await Promise.all([
    req.auditUser,
    details.brand ?? lookup('brand', details.brandId, 'name'),
    details.salesperson ?? lookup('salesperson', details.salespersonId, 'name'),
  ]);

  logger.info(AUDIT_MESSAGE, {
    action,
    user, // not `by`: a reserved word in LogQL
    role,
    userId,
    ...(dates.length && { pastDay: dates.some((date) => date < today) }),
    ...details,
    brand,
    salesperson,
  });

  const risk = riskOf(action, details, today);
  if (risk) void alertRisk(risk, { ...details, brand, salesperson, user, role });
}

module.exports = { audit };
