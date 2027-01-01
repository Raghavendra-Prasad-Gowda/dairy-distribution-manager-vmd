import { useState, useRef, useEffect } from 'react';
import api from '../../../api/axios';

export default function useRouteList({ activeBrand, date }) {
  const [routes, setRoutes]                     = useState([]);

  // The brand whose route list has arrived (or failed) — until then the page shows the loader, not "no routes".
  const [routesFor, setRoutesFor]               = useState(null);
  const [activeRouteIdx, setActiveRouteIdx]     = useState(0);

  // ─── Routes ───────────────────────────────────────────────────────────────
  // The list follows the viewed date: a route that had stock on a past day stays even if deactivated
  // since, and a route created later is not shown before it existed. Refetched when the date changes,
  // but the reset to the first route only happens on a brand change.
  const routesRef = useRef([]);
  const activeRouteIdxRef = useRef(0);
  const routesBrandRef = useRef(null);
  useEffect(() => { routesRef.current = routes; activeRouteIdxRef.current = activeRouteIdx; }, [routes, activeRouteIdx]);

  // Genuine fetch-on-dependency-change effect, not state derived from render.
  useEffect(() => {
    if (!activeBrand) return;
    const brandChanged = routesBrandRef.current !== activeBrand.id;
    routesBrandRef.current = activeBrand.id;
    const keepRouteId = brandChanged ? null : routesRef.current[activeRouteIdxRef.current]?.id;
    let cancelled = false;
    api.get(`/routes?brandId=${activeBrand.id}&date=${date}`)
      .then(r => {
        if (cancelled) return;
        const list = r.data.data ?? [];
        setRoutes(list);
        setActiveRouteIdx(Math.max(0, list.findIndex(x => x.id === keepRouteId)));
      })
      .catch(() => { if (!cancelled) setRoutes([]); })
      .finally(() => { if (!cancelled) setRoutesFor(activeBrand.id); });
    return () => { cancelled = true; };
  }, [activeBrand, date]);

  return { routes, routesFor, activeRouteIdx, setActiveRouteIdx };
}
