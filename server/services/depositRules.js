const { getIndiaDateStr } = require('../utils/dateUtils');
const money = require('../utils/money');

/**
 * Single source of truth for deposit qualification + line-amount calculation.
 *
 * Used by both balanceService (ledger writes) and reports.controller (display).
 * If these ever drift, the ledger and the report will disagree to the paisa.
 */

/**
 * @typedef {Date | string} Day
 * @typedef {{ from?: string | null, to?: string | null }} Period
 * @typedef {{ from?: string | null, rate: number }} Rate
 * @typedef {{ depositEnabled?: boolean, depositPeriods?: any }} Switch
 * @typedef {Switch & { depositPerLitre?: any, depositRates?: any }} DepositBrand
 * @typedef {Switch & { unitType?: string | null, unitSize?: any, containerType?: string | null,
 *   category?: string | null }} DepositProduct
 */

/**
 * The IST business date (YYYY-MM-DD) of a date column value.
 * @param {Day} date
 */
const toDay = (date) => new Date(date).toISOString().slice(0, 10);

/**
 * Was deposit switched on for this brand/category/product on `date`?
 * `depositPeriods` is the on/off history ([{ from, to }], `to` exclusive, null = open). A row with no
 * history has never been toggled since it was recorded, so its current switch covers every date.
 * @param {Switch | null | undefined} row
 * @param {Day} date
 */
function depositActiveOn(row, date) {
  if (!row) return false;
  if (!row.depositPeriods) return !!row.depositEnabled;
  const day = toDay(date);
  return row.depositPeriods.some(
    (/** @type {Period} */ p) => (!p.from || day >= p.from) && (!p.to || day < p.to)
  );
}

/**
 * The brand's rate per litre/kg on `date`. `depositRates` is the history ([{ from, rate }], oldest
 * first); a brand with none has never changed its rate since history was recorded.
 * @param {DepositBrand | null | undefined} brand
 * @param {Day} date
 */
function depositRateOn(brand, date) {
  if (!brand?.depositRates) return Number(brand?.depositPerLitre ?? 0);
  const day = toDay(date);
  return (
    brand.depositRates.filter((/** @type {Rate} */ r) => !r.from || day >= r.from).pop()?.rate ?? 0
  );
}

/**
 * Data to merge into a brand update when its rate changes: the new rate starts today (IST) and earlier
 * days keep theirs. A second change on the same day replaces the first.
 * @param {DepositBrand} brand
 * @param {number | undefined} rate
 * @param {string} [today]
 */
function rateHistory(brand, rate, today = getIndiaDateStr()) {
  if (rate === undefined || Number(brand.depositPerLitre ?? 0) === rate) return {};
  const rates = brand.depositRates ?? [{ from: null, rate: Number(brand.depositPerLitre ?? 0) }];
  const earlier = rates.filter((/** @type {Rate} */ r) => r.from !== today);
  const unchanged = earlier[earlier.length - 1]?.rate === rate;
  return { depositRates: unchanged ? earlier : [...earlier, { from: today, rate }] };
}

/**
 * @param {DepositProduct} product   { unitType, unitSize, containerType, depositEnabled, depositPeriods, category }
 * @param {DepositBrand} brand     { depositEnabled, depositPeriods, depositPerLitre, depositRates }
 * @param {Map<string, Switch>} categories  category name → category row
 * @param {Date} receiptDate  the switches are read as they stood on this date
 */
function qualifiesForDeposit(product, brand, categories, receiptDate) {
  if (!depositActiveOn(brand, receiptDate)) return false;
  if (depositRateOn(brand, receiptDate) <= 0) return false;
  if (!depositActiveOn(product, receiptDate)) return false;
  if (product.unitType !== 'ml' && product.unitType !== 'gram') return false;
  if (product.containerType !== 'crate' || !product.unitSize) return false;
  return depositActiveOn(categories.get(product.category ?? ''), receiptDate);
}

/**
 * Data to merge into a brand/category/product update when its switch changes. Past days are never
 * rewritten: switching off closes the open period, switching on starts one from today (IST), and
 * undoing a change on the same day restores the history exactly.
 * @param {Switch} row
 * @param {boolean | undefined} enabled
 * @param {string} [today]
 */
function depositHistory(row, enabled, today = getIndiaDateStr()) {
  if (enabled === undefined || !!row.depositEnabled === enabled) return {};
  const periods = row.depositPeriods ?? (row.depositEnabled ? [{ from: null, to: null }] : []);
  const earlier = periods.slice(0, -1);
  const last = periods[periods.length - 1];
  if (enabled) {
    return {
      depositPeriods:
        last?.to === today
          ? [...earlier, { ...last, to: null }]
          : [...periods, { from: today, to: null }],
    };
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
  const litres = money.multiply(unitSizeMlOrG, '0.001');
  return money.round(money.multiply(quantity, litres, depositPerLitre));
}

module.exports = {
  qualifiesForDeposit,
  calculateLineDeposit,
  depositActiveOn,
  depositHistory,
  depositRateOn,
  rateHistory,
};
