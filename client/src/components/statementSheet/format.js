export function fmtQty(n) {
  if (n == null) return '—';
  return Number.isInteger(n) ? n : n.toFixed(2);
}
