/** What the ledger shows, derived from the deposit summary (null while loading). */
export function ledgerFigures(data) {
  const depositRows = data?.rows.filter(r => r.dailyDeposit > 0) ?? [];
  const daysWithDeposit = depositRows.length;
  // A brand switched off keeps the deposit recorded while it was on.
  const hasHistory = Boolean(data) && (data.openingDeposit > 0 || daysWithDeposit > 0);
  // Excludes any carried-forward opening balance — an average of what accrued or was added within the
  // selected window, not the all-time total.
  const windowDeposit = (data?.totalDeposit ?? 0) - (data?.openingDeposit ?? 0);
  return {
    depositRows,
    daysWithDeposit,
    hasHistory,
    showLedger: Boolean(data) && (data.depositEnabled || hasHistory),
    avgPerDay: daysWithDeposit > 0 ? windowDeposit / daysWithDeposit : 0,
  };
}
