export function fmtCrates(qty, upc) {
  const c = upc ? qty / upc : qty;
  return Number.isInteger(c) ? String(c) : c.toFixed(2);
}

export function fmtPrice(p) {
  if (!p) return '—';
  return `₹${p % 1 === 0 ? p : Number(p).toFixed(2)}`;
}
