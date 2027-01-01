import { useMemo } from 'react';

export default function useBalanceColumns({ dispatchData, products, availData, activeBrandId, showEmptyProducts }) {
  // Salesperson rows that have at least 1 unit dispatched for this brand
  const spRows = useMemo(() => {
    if (!dispatchData || products.length === 0) return [];
    return dispatchData.rows
      .map(row => {
        const brandQty = products.reduce((s, p) => s + (row.items[p.productId]?.qty ?? 0), 0);
        // Crates taken — summed per-product (each product's own crate size),
        // same product scope as brandQty so "Total" and "Crates" always
        // reflect the same underlying data. The API sends unitsPerContainer
        // as 0 (not null) for products with no crate concept — dividing by
        // that would produce Infinity/NaN, so skip those products entirely
        // rather than falling back to 1 (which would also be wrong: it'd
        // count every loose unit as its own "crate"). Same convention as
        // DailyDispatchSummary.jsx.
        const crates = products.reduce((s, p) => {
          if (!(p.unitsPerContainer > 0)) return s;
          const qty = row.items[p.productId]?.qty ?? 0;
          return s + qty / p.unitsPerContainer;
        }, 0);
        return { salespersonId: row.salespersonId, salespersonName: row.salespersonName, items: row.items, brandQty, crates };
      })
      .filter(r => r.brandQty > 0);
  }, [dispatchData, products]);

  // Per-column totals (dispatched, received, remaining)
  const colTotals = useMemo(() => {
    const recvMap = Object.fromEntries(
      availData.filter(p => p.brandId === activeBrandId).map(p => [p.productId, p.received])
    );
    return products.map(p => {
      const dispatched = dispatchData?.totals?.[p.productId] ?? 0;
      const received   = recvMap[p.productId] ?? 0;
      return { productId: p.productId, dispatched, received, remaining: received - dispatched };
    });
  }, [products, availData, activeBrandId, dispatchData]);

  // Columns with zero dispatched are hidden by default (even if received) —
  // toggled back on via showEmptyProducts.
  const visibleProducts = useMemo(() => {
    if (showEmptyProducts) return products;
    const dispatchedIds = new Set(
      colTotals.filter(c => c.dispatched > 0).map(c => c.productId)
    );
    return products.filter(p => dispatchedIds.has(p.productId));
  }, [products, colTotals, showEmptyProducts]);

  const visibleProductIds = useMemo(
    () => new Set(visibleProducts.map(p => p.productId)),
    [visibleProducts],
  );

  const visibleColTotals = useMemo(
    () => colTotals.filter(c => visibleProductIds.has(c.productId)),
    [colTotals, visibleProductIds],
  );

  return { spRows, colTotals, visibleProducts, visibleColTotals };
}
