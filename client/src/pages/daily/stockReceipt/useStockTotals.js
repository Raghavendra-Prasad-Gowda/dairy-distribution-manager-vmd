import { useMemo } from 'react';
import { liveDeposit, routeTotals, summariseRoutes } from './totals';

export default function useStockTotals({
  products,
  getEffectiveQty,
  activeBrand,
  date,
  categories,
  getDisplayQty,
  routes,
  routeQty,
  balance,
}) {
  // ─── Derived totals ───────────────────────────────────────────────────────
  // Balance card — sum across ALL routes
  const totalAmount = products.reduce((s, p) => s + getEffectiveQty(p.id) * Number(p.costPrice), 0);

  // Recomputes as quantities are entered
  const liveDepositValue = useMemo(
    () => liveDeposit({ brand: activeBrand, date, categories, products, quantityOf: getEffectiveQty }),
    [activeBrand, categories, products, getEffectiveQty, date]
  );

  // Table / footer — active route only
  const {
    units: displayTotalUnits,
    amount: displayTotalAmount,
    crates: displayTotalCrates,
    crateLabel,
  } = routeTotals(products, getDisplayQty);

  // Per-route summary (for route strip detail)
  const routeSummary = summariseRoutes(routes, products, routeQty);
  const isOwing = balance?.closing > 0;

  return {
    totalAmount,
    liveDepositValue,
    displayTotalUnits,
    displayTotalAmount,
    displayTotalCrates,
    crateLabel,
    routeSummary,
    isOwing,
  };
}
