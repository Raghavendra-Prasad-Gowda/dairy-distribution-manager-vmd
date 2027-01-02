/** Which date rows are open. Dates are the keys, so filtering the rows keeps the right ones open. */
export function useRowExpansion(visibleRows, expandedRows, setExpandedRows) {
  const expandableDates = visibleRows
    .filter(r => [r.receipts, r.payments, r.topUps].some(list => list?.length > 0))
    .map(r => r.date);

  return {
    expandableDates,
    allExpanded: expandableDates.length > 0 && expandableDates.every(d => expandedRows.has(d)),
    toggleRow: date => setExpandedRows(prev => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    }),
    expandAll: () => setExpandedRows(new Set(expandableDates)),
    collapseAll: () => setExpandedRows(new Set()),
  };
}
