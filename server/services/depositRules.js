const { getIndiaDateStr } = require('../utils/dateUtils');

/**
 * Single source of truth for deposit qualification + line-amount calculation.
 *
 * Used by both balanceService (ledger writes) and reports.controller (display).
 * If these ever drift, the ledger and the report will disagree to the paisa.
 */

/**
 * @param {Object} product   { unitType, unitSize, containerType, depositEnabled, category }
 * @param {Object} brand     { depositEnabled, depositPerLitre }
 * @param {Map<string, Date|null>} enabledCategories  deposit-bearing category name → its depositFrom
 * @param {Date} receiptDate  stock dated before a switch was turned on carries no deposit
 */
function qualifiesForDeposit(product, brand, enabledCategories, receiptDate) {
  if (!brand?.depositEnabled) return false;
  if (Number(brand.depositPerLitre ?? 0) <= 0) return false;
  if (!product?.depositEnabled) return false;
  if (product.unitType !== 'ml' && product.unitType !== 'gram') return false;
  if (product.containerType !== 'crate') return false;
  if (!product.unitSize) return false;
  const category = product.category ?? '';
  if (!enabledCategories.has(category)) return false;
  // A null depositFrom (switched on before the date was recorded) counts for every date.
  return [brand.depositFrom, product.depositFrom, enabledCategories.get?.(category)]
    .every(from => !from || receiptDate >= from);
}

/**
 * Data to merge into a brand/category/product update: switching deposit on starts it from today (IST);
 * saving an already-enabled row leaves its start date alone.
 */
function depositStart(wasEnabled, enabled) {
  return enabled && !wasEnabled ? { depositFrom: new Date(getIndiaDateStr()) } : {};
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

module.exports = { qualifiesForDeposit, calculateLineDeposit, depositStart };
