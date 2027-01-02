/** Number formats shared across screens and prints. Rupee totals use `formatCurrency` (dateUtils). */

/**
 * Whole numbers print plain, anything else to 2 decimals — crates, litres, kilos and quantities.
 * @param {number} n
 */
export function formatQty(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

/**
 * "2.50 Crates" — the label takes an "s" for anything but exactly one.
 * @param {number} count
 * @param {string} label
 */
export function formatContainers(count, label) {
  return `${formatQty(count)} ${label}${count !== 1 ? 's' : ''}`;
}

/**
 * A unit price, which may carry up to 4 decimals: "₹1,234.50", "₹12.3456".
 * @param {number | string} value
 */
export function formatRate(value) {
  return `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
}
