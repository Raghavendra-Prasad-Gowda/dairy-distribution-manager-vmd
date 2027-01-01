'use strict';

const AppError = require('../utils/AppError');
const { getActingUsername } = require('../utils/actor');
const { getIndiaDateStr } = require('../utils/dateUtils');
const { isLockedForAccountant } = require('./accountantLock');

const dateOf = (payment) => payment.paymentDate.toISOString().slice(0, 10);

/**
 * The accountant's lock on payments of one entity + date (a brand's dairy payments, a salesperson's collections).
 * They may record a payment only while the date is unlocked, and edit or delete only one they recorded on such a
 * date. Admin and superadmin are not restricted.
 *
 * @param {object} config
 * @param {string} config.model    Prisma model holding the lock rows.
 * @param {string} config.idField  Entity column on both the lock and the payment, e.g. 'brandId'.
 * @param {string} config.subject  Used in refusal messages.
 */
function createPaymentLock({ model, idField, subject }) {
  const uniqueName = `${idField}_paymentDate`;
  const keyOf = (id, date) => ({ [idField]: id, paymentDate: new Date(date) });

  /** Future dates are never open to the accountant. */
  async function isLocked(db, id, date) {
    if (date > getIndiaDateStr()) return true;
    const row = await db[model].findUnique({ where: { [uniqueName]: keyOf(id, date) } });
    return isLockedForAccountant(row, date);
  }

  async function write(db, id, date, locked, changedBy) {
    const key = keyOf(id, date);
    await db[model].upsert({
      where: { [uniqueName]: key },
      create: { ...key, isLocked: locked, changedBy },
      update: { isLocked: locked, changedBy, changedAt: new Date() },
    });
  }

  async function assertDateOpen(db, req, id, date) {
    if (req.user.role !== 'accountant') return;
    if (await isLocked(db, id, date)) {
      throw new AppError(
        `Payments for this ${subject} and date are locked. Ask an admin to unlock it.`,
        403
      );
    }
  }

  /** The accountant's username (null for other roles, or if the account is gone), for the ownership check. */
  const accountantUsername = (req) =>
    req.user.role === 'accountant' ? getActingUsername(req, null) : null;

  async function assertMayChange(db, req, payment, username) {
    if (req.user.role !== 'accountant') return;
    if (!payment.createdBy || payment.createdBy !== username) {
      throw new AppError('Accountants can change only payments they recorded. Ask an admin.', 403);
    }
    await assertDateOpen(db, req, payment[idField], dateOf(payment));
  }

  /** For the accountant, flags each payment they may still edit or delete (`canModify`). */
  async function withCanModify(db, req, payments) {
    if (req.user.role !== 'accountant') return payments;
    const username = await accountantUsername(req);
    const locks = new Map();
    return Promise.all(
      payments.map(async (p) => {
        if (!p.createdBy || p.createdBy !== username) return { ...p, canModify: false };
        const key = `${p[idField]}|${dateOf(p)}`;
        if (!locks.has(key)) locks.set(key, isLocked(db, p[idField], dateOf(p)));
        return { ...p, canModify: !(await locks.get(key)) };
      })
    );
  }

  return { isLocked, write, assertDateOpen, assertMayChange, accountantUsername, withCanModify };
}

const dairyPaymentLock = createPaymentLock({
  model: 'dairyPaymentLock',
  idField: 'brandId',
  subject: 'brand',
});
const collectionLock = createPaymentLock({
  model: 'salespersonPaymentLock',
  idField: 'salespersonId',
  subject: 'salesperson',
});

module.exports = { dairyPaymentLock, collectionLock, dateOf };
