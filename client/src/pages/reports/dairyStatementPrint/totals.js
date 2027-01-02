const sum = (list, valueOf) => list?.reduce((s, item) => s + valueOf(item), 0) ?? 0;

/**
 * What the printed dairy statement shows. A route print lists the days that route received stock and bills only
 * that route, as on screen. Payments, top-ups and the closing balance belong to the brand, not to a route.
 */
export function printTotals(rows, routeId) {
  const routeReceipts = r => (r.receipts ?? []).filter(rc => String(rc.routeId) === routeId);
  const shownRows = routeId ? rows?.filter(r => routeReceipts(r).length > 0) : rows;
  const billOf = r => (routeId
    ? routeReceipts(r).reduce((s, rc) => s + rc.amount, 0)
    : r.stockValue + (r.depositValue ?? 0));
  // Top-ups ADD to the closing balance, so the printed sheet must show them
  // or its own columns won't reconcile. Column appears only when non-zero.
  const totalTopUp = sum(rows, r => Number(r.topUpAmount ?? 0));
  return {
    shownRows,
    billOf,
    totalBill: sum(shownRows, billOf),
    totalPaid: sum(rows, r => r.amountPaid),
    closing: rows?.length ? rows[rows.length - 1].closingBalance : 0,
    totalTopUp,
    showTopUp: !routeId && totalTopUp !== 0,
  };
}
