import { useMemo } from 'react';
import { useApiResources } from '../../../hooks/useApiResources';
import { usePaymentFilters } from '../../../hooks/usePaymentFilters';

export default function useCollectionDetail({ selectedSpId, openedOn }) {
  const detailUrls = useMemo(() => (
    selectedSpId
      ? [`/salesperson-balance/${selectedSpId}?date=${openedOn}`, `/salesperson-payments?salespersonId=${selectedSpId}`]
      : []
  ), [selectedSpId, openedOn]);

  const { data, loading, refetch: fetchDetail, setData } = useApiResources(detailUrls, {
    initialData: { balance: null, payments: [] },
    select: ([bal, pmts]) => ({ balance: bal, payments: pmts ?? [] }),
  });
  const { balance, payments } = data;

  // History filter + pagination — shared hook
  const history = usePaymentFilters(payments, { resetDeps: [selectedSpId] });

  return { loading, fetchDetail, setData, balance, payments, history };
}
