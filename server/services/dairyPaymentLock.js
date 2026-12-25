'use strict';

const { isLockedForAccountant } = require('./accountantLock');
const { getIndiaDateStr } = require('../utils/dateUtils');

const paymentLockKey = (brandId, date) => ({ brandId, paymentDate: new Date(date) });

/** Future dates are never open to the accountant. */
async function isPaymentDateLocked(db, brandId, date) {
  if (date > getIndiaDateStr()) return true;
  const row = await db.dairyPaymentLock.findUnique({ where: { brandId_paymentDate: paymentLockKey(brandId, date) } });
  return isLockedForAccountant(row, date);
}

async function writePaymentLock(db, brandId, date, isLocked, changedBy) {
  const key = paymentLockKey(brandId, date);
  await db.dairyPaymentLock.upsert({
    where: { brandId_paymentDate: key },
    create: { ...key, isLocked, changedBy },
    update: { isLocked, changedBy, changedAt: new Date() },
  });
}

module.exports = { isPaymentDateLocked, writePaymentLock };
