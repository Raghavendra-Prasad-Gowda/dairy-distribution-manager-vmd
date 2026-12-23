const { getIndiaDateStr } = require('../utils/dateUtils');

/**
 * Single source of truth for deposit qualification + line-amount calculation.
 *
 * Used by both balanceService (ledger writes) and reports.controller (display).
 * If these ever drift, the ledger and the report will disagree to the paisa.
 */

/** The IST business date (YYYY-MM-DD) of a date column value. */
const toDay = (date) => new Date(date).toISOString().slice(0, 10);

/**
 * Was deposit switched on for this brand/category/product on `date`?
 * `depositPeriods` is the on/off history ([{ from, to }], `to` exclusive, null = open). A row with no
 * history has never been toggled since it was recorded, so its current switch covers every date.
 */
function depositActiveOn(row, date) {
  if (!row) return false;
  if (!row.depositPeriods) return !!row.depositEnabled;
  const day = toDay(date);
  return row.depositPeriods.some(p => (!p.from || day >= p.from) && (!p.to || day < p.to));
}

/**
 * @param {Object} product   { unitType, unitSize, containerType, depositEnabled, depositPeriods, category }
 * @param {Object} brand     { depositEnabled, depositPeriods, depositPerLitre }
 * @param {Map<string, Object>} categories  category name → category row
 * @param {Date} receiptDate  the switches are read as they stood on this date
 */
function qualifiesForDeposit(product, brand, categories, receiptDate) {
  if (!depositActiveOn(brand, receiptDate)) return false;
  if (Number(brand.depositPerLitre ?? 0) <= 0) return false;
  if (!depositActiveOn(product, receiptDate)) return false;
  if (product.unitType !== 'ml' && product.unitType !== 'gram') return false;
  if (product.containerType !== 'crate' || !product.unitSize) return false;
  return depositActiveOn(categories.get(product.category ?? ''), receiptDate);
}

/**
 * Data to merge into a brand/category/product update when its switch changes. Past days are never
 * rewritten: switching off closes the open period, switching on starts one from today (IST), and
 * undoing a change on the same day restores the history exactly.
 */
function depositHistory(row, enabled, today = getIndiaDateStr()) {
  if (enabled === undefined || !!row.depositEnabled === enabled) return {};
  const periods = row.depositPeriods ?? (row.depositEnabled ? [{ from: null, to: null }] : []);
  const earlier = periods.slice(0, -1);
  const last = periods[periods.length - 1];
  if (enabled) {
    return { depositPeriods: last?.to === today ? [...earlier, { ...last, to: null }] : [...periods, { from: today, to: null }] };
  }
  if (!last || last.to !== null) return { depositPeriods: periods };
  return { depositPeriods: last.from === today ? earlier : [...earlier, { ...last, to: today }] };
}

/**
 * Returns the deposit amount in rupees for a single qualifying receipt line,
 * rounded to 2 decimal places (paisa). Callers should sum these without
 * re-rounding to avoid drift.
 *
 * @param {number} quantity      Whole units (e.g., bottles or pouches).
 * @param {number} unitSizeMlOrG Pack size in ml or grams.
 * @param {number} depositPerLitre Rupees per litre/kg of deposit.
 */
function calculateLineDeposit(quantity, unitSizeMlOrG, depositPerLitre) {
  const litres = Number(unitSizeMlOrG) / 1000;
  return Math.round(Number(quantity) * litres * Number(depositPerLitre) * 100) / 100;
}

module.exports = { qualifiesForDeposit, calculateLineDeposit, depositActiveOn, depositHistory };
