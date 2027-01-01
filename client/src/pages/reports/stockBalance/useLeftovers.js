import { useMemo } from 'react';

export default function useLeftovers({ availData, activeBrandId, colTotals, products }) {
  // costPrice isn't on the daily-dispatch product list, only on the
  // availability response — build a lookup so the leftover chip and dialog can
  // show a rupee figure, not just a product count.
  const costMap = useMemo(
    () => Object.fromEntries(
      availData.filter(p => p.brandId === activeBrandId).map(p => [p.productId, Number(p.costPrice ?? 0)])
    ),
    [availData, activeBrandId]
  );

  // Every product whose supply and dispatch disagree, in the layout order the
  // API already sorted `products` into (brand → category → displayOrder →
  // name), so the dialog's category grouping needs no re-sort. Built from the
  // FULL column set rather than visibleColTotals, so a product with zero
  // dispatches — hidden by the default Entered-only view and often the biggest
  // leftover — is still counted.
  const leftoverItems = useMemo(() => {
    const totalsById = new Map(colTotals.map(c => [c.productId, c]));
    return products.reduce((acc, p) => {
      const totals = totalsById.get(p.productId);
      if (!totals || totals.remaining === 0) return acc;
      acc.push({
        productId:         p.productId,
        productName:       p.productName,
        category:          p.category ?? null,
        unitsPerContainer: p.unitsPerContainer ?? 0,
        supply:            totals.received,
        dispatched:        totals.dispatched,
        left:              totals.remaining,
        // Cost value of the mismatch in either direction — the sections in the
        // dialog keep the two apart, so this stays a positive figure.
        value:             Math.abs(totals.remaining) * (costMap[p.productId] ?? 0),
      });
      return acc;
    }, []);
  }, [products, colTotals, costMap]);

  // The chip counts and prices only genuine leftovers (supply > dispatched) —
  // that is what "not fully dispatched" means, and it keeps an over-dispatched
  // product from subtracting its value and making a real leftover look smaller
  // than it is. Over-dispatches still surface, in their own dialog section.
  const shortProducts = useMemo(() => leftoverItems.filter(i => i.left > 0), [leftoverItems]);

  const shortValue = useMemo(
    () => shortProducts.reduce((s, i) => s + i.value, 0),
    [shortProducts]
  );

  return { leftoverItems, shortProducts, shortValue };
}
