import { useMemo } from 'react';

export default function useBalanceTotals({ visibleProducts, visibleColTotals, colTotals }) {
  // Consecutive category groups for the two-row header — built over the
  // visible column list so colSpan counts match the rendered <th>s.
  const categoryGroups = useMemo(() => {
    const groups = [];
    for (const p of visibleProducts) {
      const cat = p.category || null;
      if (groups.length > 0 && groups[groups.length - 1].category === cat) {
        groups[groups.length - 1].count += 1;
      } else {
        groups.push({ category: cat, count: 1 });
      }
    }
    return groups;
  }, [visibleProducts]);

  const crateData = useMemo(() => {
    return visibleColTotals.map(c => {
      const product = visibleProducts.find(p => p.productId === c.productId);
      // Same guard as spRows above — unitsPerContainer is 0 (not null) for
      // non-containerized products, so treat 0/unset as "no crate concept"
      // (0 crates) instead of dividing by it.
      const unitsPerContainer = product?.unitsPerContainer > 0 ? product.unitsPerContainer : null;
      return {
        productId: c.productId,
        cratesReceived: unitsPerContainer ? c.received / unitsPerContainer : 0,
        cratesDispatched: unitsPerContainer ? c.dispatched / unitsPerContainer : 0,
      };
    });
  }, [visibleColTotals, visibleProducts]);

  const grandTotals = useMemo(() => {
    const cratesReceived   = crateData.reduce((s, c) => s + c.cratesReceived, 0);
    const cratesDispatched = crateData.reduce((s, c) => s + c.cratesDispatched, 0);
    return {
      dispatched: colTotals.reduce((s, c) => s + c.dispatched, 0),
      received:   colTotals.reduce((s, c) => s + c.received,   0),
      remaining:  colTotals.reduce((s, c) => s + c.remaining,  0),
      cratesReceived,
      cratesDispatched,
      crateShortage: cratesReceived - cratesDispatched,
    };
  }, [colTotals, crateData]);

  return { categoryGroups, crateData, grandTotals };
}
