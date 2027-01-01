import { useApiResources } from '../../../hooks/useApiResources';
import { usePaymentFilters } from '../../../hooks/usePaymentFilters';

export default function useDairyLedger({ activeBrandId, today }) {
  const dataUrls = activeBrandId
    ? [`/dairy-balance/${activeBrandId}?date=${today}`, `/dairy-payments?brandId=${activeBrandId}`]
    : [];

  const { data, loading, refetch: fetchAll } = useApiResources(dataUrls, {
    initialData: { balance: null, payments: [] },
    select: ([bal, pmts]) => ({ balance: bal, payments: pmts ?? [] }),
  });

  // No `?.`/`??` fallback here on purpose — initialData already guarantees
  // this shape, so destructuring directly keeps `payments`'s array
  // reference stable across renders (a fresh `?? []` literal on every
  // render would invalidate the filteredPayments useMemo in usePaymentFilters).
  const { balance, payments } = data;

  // Search + filter + pagination — shared hook
  const history = usePaymentFilters(payments, { searchable: true, resetDeps: [activeBrandId] });

  return { loading, fetchAll, balance, payments, history };
}
