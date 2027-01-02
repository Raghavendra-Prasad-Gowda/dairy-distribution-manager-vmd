import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export function useProfitLoss({ from, to, enabled, notify }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch lives inside the effect so no state is set synchronously during render, and the `cancelled` flag
  // drops a slow in-flight response if the dates change again before it lands — otherwise an earlier, slower
  // request could overwrite the newer range's figures.
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const r = await api.get(`/reports/profit-loss?from=${from}&to=${to}`);
        if (!cancelled) setData(r.data.data);
      } catch (e) {
        if (cancelled) return;
        setData(null);
        notify(e.response?.data?.error ?? 'Failed to load profit & loss', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [from, to, notify, enabled]);

  return { data, loading };
}
