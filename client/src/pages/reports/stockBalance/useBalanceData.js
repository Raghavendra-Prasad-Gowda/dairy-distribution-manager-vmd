import { useApiResources } from '../../../hooks/useApiResources';
import { useMemo } from 'react';

export default function useBalanceData({ date, selectedBrandId }) {
  // A monotonic request-id inside useApiResources drops a slow, now-stale
  // response if the date changes again before it lands — the same
  // protection the old cancelled-flag effect gave, now built into the hook.
  const { data, loading, error } = useApiResources(
    [`/stock-receipts/availability?date=${date}`, `/reports/daily-dispatch?date=${date}&includeReceipts=1`],
    { initialData: [[], null], notifyOnError: false }
  );
  const [availData, dispatchData] = data;

  // Brand tabs are derived from the daily-dispatch response rather than a
  // separate GET /brands call: /brands is admin-only (see routes/brands.js),
  // but this page is also reachable by a dispatcher (requireAdminOrDispatcher
  // on /reports/daily-dispatch), so fetching /brands directly used to 403 for
  // that role and break the whole page with "Failed to load brands" even
  // though the dispatch data itself loaded fine.
  const brands = useMemo(
    () => (dispatchData?.brands ?? []).map(b => ({ id: b.brandId, name: b.brandName })),
    [dispatchData]
  );

  // Falls back to the first brand whenever the current selection isn't (or
  // is no longer) in the list — e.g. before any dispatch data has loaded, or
  // if a previously-selected brand has no activity for the picked date.
  // Derived instead of synced via an effect so there's no extra render.
  const activeBrandId = useMemo(() => {
    if (brands.some(b => b.id === selectedBrandId)) return selectedBrandId;
    return brands[0]?.id ?? null;
  }, [brands, selectedBrandId]);

  // Column definitions — products for the active brand
  const products = useMemo(() => {
    if (!dispatchData || !activeBrandId) return [];
    return dispatchData.brands.find(b => b.brandId === activeBrandId)?.products ?? [];
  }, [dispatchData, activeBrandId]);

  return { loading, error, availData, dispatchData, brands, activeBrandId, products };
}
