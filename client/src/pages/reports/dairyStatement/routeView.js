export function rowsForRoute(rows, routeId) {
  if (!routeId) return rows;
  return rows.filter(row => row.receipts?.some(r => String(r.routeId) === String(routeId)));
}

export function openStatementPrint({ activeBrandId, from, to, routes, selectedRouteId }) {
  const selectedRoute = routes.find(rt => String(rt.id) === String(selectedRouteId));
  const routeParam    = selectedRouteId ? `&routeId=${selectedRouteId}` : '';
  const routeNumParam = selectedRoute ? `&routeNumber=${encodeURIComponent(selectedRoute.routeNumber)}` : '';
  window.open(`/print/dairy-statement?brandId=${activeBrandId}&from=${from}&to=${to}${routeParam}${routeNumParam}`, '_blank');
}
