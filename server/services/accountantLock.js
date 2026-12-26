'use strict';

const { getIndiaDateStr, isUnlockActive } = require('../utils/dateUtils');

/**
 * How the accountant's locks (stock receipts, dairy payments) read a row for one brand + date. A locked row is
 * locked; an unlocked row is open until the next 12 AM (midnight) IST and locked after that; with no row, past days are locked.
 */
function isLockedForAccountant(row, date) {
  return row ? row.isLocked || !isUnlockActive(row.changedAt) : date < getIndiaDateStr();
}

module.exports = { isLockedForAccountant };
