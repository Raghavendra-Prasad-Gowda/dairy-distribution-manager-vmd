/**
 * Was deposit switched on for this brand/category/product on `date` (YYYY-MM-DD)?
 * Mirrors depositActiveOn in server/services/depositRules.js.
 */
export function depositActiveOn(row, date) {
  if (!row?.depositPeriods) return !!row?.depositEnabled;
  return row.depositPeriods.some(p => (!p.from || date >= p.from) && (!p.to || date < p.to));
}
