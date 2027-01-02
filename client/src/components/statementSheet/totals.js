const sum = (rows, valueOf) => rows?.reduce((s, r) => s + valueOf(r), 0) ?? 0;

export function statementTotals(rows) {
  // Top-ups ADD to the due, so the printed sheet must show them or its own
  // columns won't reconcile. Column appears only when the range has any.
  const totalTopUp = sum(rows, r => Number(r.topUpAmount ?? 0));
  return {
    totalGiven: sum(rows, r => r.stockGiven),
    totalCollected: sum(rows, r => r.amountPaid),
    closing: rows?.length ? rows[rows.length - 1].closingBalance : 0,
    totalTopUp,
    showTopUp: totalTopUp !== 0,
  };
}
