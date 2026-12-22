/**
 * IST-aware date helpers for the server. Mirror of client/src/utils/dateUtils.js
 * — both sides must agree on what "today" means so lock-by-date decisions don't
 * disagree between UI and API.
 */

/** Returns today's date in India timezone as YYYY-MM-DD. */
function getIndiaDateStr() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

/** Returns tomorrow's date in India timezone as YYYY-MM-DD. */
function getIndiaTomorrowStr() {
  const [y, m, d] = getIndiaDateStr().split('-').map(Number);
  const date = new Date(y, m - 1, d + 1); // local calendar arithmetic, no UTC conversion
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

/**
 * The last instant of an IST business day (YYYY-MM-DD). Used to ask "did this row exist by that day?"
 * of a createdAt timestamp: a product created at any time during that IST day counts as existing.
 */
function getIndiaDayEnd(dateStr) {
  return new Date(`${dateStr}T23:59:59.999+05:30`);
}

/**
 * Is an admin's unlock still open? Every unlock that nobody locks again ends at the next 3:00 AM IST after it was
 * made. Checked when the lock is read, so it needs no scheduled job (the server may be asleep at 3 AM).
 */
function isUnlockActive(unlockedAt, now = new Date()) {
  if (!unlockedAt) return false;
  // Shifting by (IST offset − 3h) makes each 3 AM IST boundary fall on a UTC midnight.
  const lockDay = (time) => Math.floor((new Date(time).getTime() + (5.5 - 3) * 3600000) / 86400000);
  return lockDay(unlockedAt) === lockDay(now);
}

module.exports = { getIndiaDateStr, getIndiaTomorrowStr, getIndiaDayEnd, isUnlockActive };
