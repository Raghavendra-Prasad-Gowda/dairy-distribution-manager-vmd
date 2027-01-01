import { useState, useEffect, useCallback } from 'react';
import api from '../../../api/axios';
import { useApiResources } from '../../../hooks/useApiResources';

export default function useStockEntries({ activeBrand, notify, date, setCollapsedCategories }) {
  const [categories, setCategories]             = useState([]);

  // ─── Categories ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeBrand) return;
    api.get(`/categories?brandId=${activeBrand.id}`)
      .then(r => setCategories(r.data.data ?? []))
      .catch(() => notify('Could not load the categories.', 'error'));
  }, [activeBrand, notify]);

  // ─── Products + Receipts ──────────────────────────────────────────────────
  const dataUrls = activeBrand
    ? [`/products?brandId=${activeBrand.id}&date=${date}`, `/stock-receipts?date=${date}&brandId=${activeBrand.id}`]
    : [];

  const { data, loading, setData } = useApiResources(dataUrls, {
    initialData: { products: [], routeQty: {}, savedRouteIds: new Set(), dirtyRouteIds: new Set() },
    select: ([prodPayload, receiptPayload]) => {
      // A product hidden from entry today must still show on a date it was bought on (hasReceiptOnDate).
      const prods    = (prodPayload ?? []).filter(p => p.showInStockReceipt !== false || p.hasReceiptOnDate);
      const receipts = receiptPayload ?? [];

      // Map saved receipts back into routeQty (keyed by actual route DB id)
      const rqty = {};
      for (const p of prods) rqty[p.id] = {};
      const routeIdsWithData = new Set();
      for (const r of receipts) {
        if (r.routeId && r.routeId !== 0 && rqty[r.productId] !== undefined) {
          rqty[r.productId][r.routeId] = String(r.quantity);
          routeIdsWithData.add(r.routeId);
        }
      }
      setCollapsedCategories({});
      return { products: prods, routeQty: rqty, savedRouteIds: routeIdsWithData, dirtyRouteIds: new Set() };
    },
  });
  const { products, routeQty, savedRouteIds, dirtyRouteIds } = data;

  const getEffectiveQty = useCallback(
    (productId) => Object.values(routeQty[productId] ?? {}).reduce((s, v) => s + (parseFloat(v) || 0), 0),
    [routeQty]
  );

  return {
    categories,
    loading,
    setData,
    products,
    routeQty,
    savedRouteIds,
    dirtyRouteIds,
    getEffectiveQty,
  };
}
