import { getIndiaDate } from '../../../utils/dateUtils';
import { useState } from 'react';
import { useApiResources } from '../../../hooks/useApiResources';

export default function useBalanceHistory({ salespersonId }) {
  const today = getIndiaDate();
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 20 });

  // Date range filters — default to today
  const [fromDate, setFromDate] = useState(getIndiaDate());
  const [toDate, setToDate] = useState(getIndiaDate());

  // A monotonic request-id inside useApiResources drops a slow, now-stale
  // response if the filters change again before it lands — the same
  // protection the old cancelled-flag effect gave, now built into the hook.
  const { data, loading, error } = useApiResources(
    salespersonId ? [
      `/salesperson-balance/${salespersonId}?date=${today}`,
      `/salesperson-balance/${salespersonId}/history?page=${pagination.page}&limit=${pagination.limit}&from=${fromDate}&to=${toDate}`,
    ] : null,
    {
      initialData: [null, null],
      notifyOnError: false,
      // The history endpoint's own pagination (server-echoed page/limit,
      // plus the real total/pages) drives the next fetch's page/limit — set
      // it here, inside the fetch's async continuation, same as the old
      // effect did before its cancelled-flag guard.
      select: ([balPayload, histPayload]) => {
        if (histPayload?.pagination) setPagination(histPayload.pagination);
        return [balPayload, histPayload];
      },
    }
  );
  const [balPayload, histPayload] = data;
  const balance = balPayload || { openingBalance: 0, stockGiven: 0, amountPaid: 0, closingBalance: 0 };
  const history = histPayload?.items ?? [];

  return {
    pagination,
    setPagination,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    loading,
    error,
    balance,
    history,
  };
}
