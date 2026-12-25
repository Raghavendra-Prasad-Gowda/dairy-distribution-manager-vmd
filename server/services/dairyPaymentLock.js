'use strict';

const { isLockedForAccountant } = require('./accountantLock');

const paymentLockKey = (brandId, date) => ({ brandId, paymentDate: new Date(date) });

async function isPaymentDateLocked(db, brandId, date) {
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
