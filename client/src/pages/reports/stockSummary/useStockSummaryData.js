import { useState, useEffect } from 'react';
import { getFirstDayOfMonth, getIndiaDate } from '../../../utils/dateUtils';
import api from '../../../api/axios';
import { useApiResource } from '../../../hooks/useApiResource';

export default function useStockSummaryData({ shellActiveBrandId, notify }) {
  const [from, setFrom]             = useState(getFirstDayOfMonth());
  const [to, setTo]                 = useState(getIndiaDate());
  const [expanded, setExpanded]     = useState(new Set());
  const [routes, setRoutes]         = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');

  // A route belongs to one brand, so the choice is dropped when the shell switches brand.
  const [routeBrandId, setRouteBrandId] = useState(shellActiveBrandId);

  if (routeBrandId !== shellActiveBrandId) {
    setRouteBrandId(shellActiveBrandId);
    setSelectedRouteId('');
    setExpanded(new Set());
  }

  useEffect(() => {
    const brandParam = shellActiveBrandId ? `?brandId=${shellActiveBrandId}` : '';
    api.get(`/routes${brandParam}`)
      .then(r => setRoutes(r.data.data ?? []))
      .catch(() => notify('Could not load the routes.', 'error'));
  }, [shellActiveBrandId, notify]);
  const brandParam = shellActiveBrandId ? `&brandId=${shellActiveBrandId}` : '';
  const routeParam = selectedRouteId   ? `&routeId=${selectedRouteId}`     : '';

  const { data, loading, error } = useApiResource(
    `/reports/stock-summary?from=${from}&to=${to}${brandParam}${routeParam}`,
    { notifyOnError: false }
  );

  function toggle(key) {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  return {
    from,
    setFrom,
    to,
    setTo,
    expanded,
    setExpanded,
    routes,
    selectedRouteId,
    setSelectedRouteId,
    data,
    loading,
    error,
    toggle,
  };
}
