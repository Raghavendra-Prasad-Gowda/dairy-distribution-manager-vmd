import { formatQty } from '../../../utils/format';
export function fmtCrates(qty, upc) {
  const c = upc ? qty / upc : qty;
  return formatQty(c);
}

export function fmtPrice(p) {
  if (!p) return '—';
  return `₹${formatQty(Number(p))}`;
}

export function fmtLiters(qty, unitSize) {
  if (!unitSize) return null;
  const l = (qty * unitSize) / 1000;
  return formatQty(l);
}

export function fmtKgs(qty, unitSizeGrams) {
  if (!unitSizeGrams) return null;
  const k = (qty * unitSizeGrams) / 1000;
  return formatQty(k);
}
