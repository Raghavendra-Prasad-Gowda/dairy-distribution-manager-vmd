import { useMemo } from 'react';
import { buildHierarchy, categoriesOf, totalsFor, filledProducts } from './totals';

export default function useEntryTotals({ products, search, qty }) {
  // ─── Build hierarchy ──────────────────────────────────────────────────────
  const hierarchy = useMemo(() => buildHierarchy(products, search), [products, search]);

  const flatProducts = useMemo(
    () => hierarchy.flatMap(br => categoriesOf(br).flatMap(c => c.products)),
    [hierarchy]
  );

  // ─── Totals ───────────────────────────────────────────────────────────────
  const brandTotals = useMemo(
    () => hierarchy.map(br => ({
      brandId: br.brandId,
      brandName: br.brandName,
      ...totalsFor(categoriesOf(br).flatMap(c => c.products), qty),
    })),
    [hierarchy, qty]
  );

  const grandTotal = useMemo(() => ({
    value:  brandTotals.reduce((s, b) => s + b.value, 0),
    crates: brandTotals.reduce((s, b) => s + b.crates, 0),
    litres: brandTotals.reduce((s, b) => s + b.litres, 0),
    kg:     brandTotals.reduce((s, b) => s + b.kg, 0),
  }), [brandTotals]);
  const totalUnits   = products.reduce((s, p) => s + (parseFloat(qty[p.productId]) || 0), 0);
  const filledCount  = filledProducts(products, qty).length;

  return { hierarchy, flatProducts, brandTotals, grandTotal, totalUnits, filledCount };
}
