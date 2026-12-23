/**
 * Was deposit switched on for this brand/category/product on `date` (YYYY-MM-DD)?
 * Mirrors depositActiveOn in server/services/depositRules.js.
 */
export function depositActiveOn(row, date) {
  if (!row?.depositPeriods) return !!row?.depositEnabled;
  return row.depositPeriods.some(p => (!p.from || date >= p.from) && (!p.to || date < p.to));
}

/** The brand's deposit rate per litre/kg on `date`. Mirrors depositRateOn on the server. */
export function depositRateOn(brand, date) {
  if (!brand?.depositRates) return Number(brand?.depositPerLitre ?? 0);
  return brand.depositRates.filter(r => !r.from || date >= r.from).pop()?.rate ?? 0;
}
