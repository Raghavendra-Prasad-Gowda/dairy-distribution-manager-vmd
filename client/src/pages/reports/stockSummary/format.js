export function fmtCrates(qty, upc) {
  const c = upc ? qty / upc : qty;
  return Number.isInteger(c) ? String(c) : c.toFixed(2);
}

export function fmtPrice(p) {
  if (!p) return '—';
  return `₹${p % 1 === 0 ? p : p.toFixed(2)}`;
}

export function fmtLiters(qty, unitSize) {
  if (!unitSize) return null;
  const l = (qty * unitSize) / 1000;
  return Number.isInteger(l) ? String(l) : l.toFixed(2);
}

export function fmtKgs(qty, unitSizeGrams) {
  if (!unitSizeGrams) return null;
  const k = (qty * unitSizeGrams) / 1000;
  return Number.isInteger(k) ? String(k) : k.toFixed(2);
}
