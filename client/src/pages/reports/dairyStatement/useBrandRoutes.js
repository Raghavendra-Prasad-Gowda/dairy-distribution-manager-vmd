import { useState, useEffect } from 'react';
import api from '../../../api/axios';

/** The brand's routes and the one filtered on, which resets when the brand changes. */
export function useBrandRoutes(activeBrandId) {
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');

  useEffect(() => {
    if (!activeBrandId) return;
    let cancelled = false;
    (async () => {
      setSelectedRouteId('');
      try {
        const r = await api.get(`/routes?brandId=${activeBrandId}`);
        if (!cancelled) setRoutes(r.data.data ?? []);
      } catch {
        if (!cancelled) setRoutes([]);
      }
    })();
    return () => { cancelled = true; };
  }, [activeBrandId]);

  return { routes, selectedRouteId, setSelectedRouteId };
}
