import { useState, useCallback, useEffect } from 'react';
import api from '../../../api/axios';

export default function useRouteBreakdown({ activeBrandId, today }) {
  // Breakdown panel state. The loading flag is tracked (set around the fetch
  // below) but not currently rendered anywhere — no skeleton/spinner reads it
  // yet — so the read side is intentionally unused for now.
  const [breakdown,         setBreakdown]        = useState(null);
  const [_breakdownLoading, setBreakdownLoading] = useState(false);

  // Prefill state wired into PaymentForm
  const [paymentPrefill,   setPaymentPrefill]   = useState(null);

  const fetchBreakdown = useCallback(async () => {
    if (!activeBrandId) return;
    setBreakdownLoading(true);
    try {
      const res = await api.get(`/dairy-balance/route-breakdown?brandId=${activeBrandId}&from=${today}&to=${today}`);
      setBreakdown(res.data.data);
    } catch {
      setBreakdown([]);
    } finally {
      setBreakdownLoading(false);
    }
  }, [activeBrandId, today]);

  // Balance + payments are fetched automatically by useApiResources whenever
  // activeBrandId changes (dataUrls updates); only the breakdown needs an
  // explicit trigger here.
  useEffect(() => {
    if (!activeBrandId) return;
    // fetchBreakdown sets loading/breakdown state — a genuine fetch-on-dep-
    // change effect, not state derived from render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBreakdown();
  }, [activeBrandId, fetchBreakdown]);

  return { breakdown, paymentPrefill, setPaymentPrefill };
}
