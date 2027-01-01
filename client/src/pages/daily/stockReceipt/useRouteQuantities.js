

export default function useRouteQuantities({ activeRoute, routeQty, setData }) {
  // Qty for the currently selected route — drives the table
  const getDisplayQty = (productId) =>
    activeRoute ? (parseFloat(routeQty[productId]?.[activeRoute.id]) || 0) : 0;

  // Raw string in the input box
  const getInputVal = (productId) =>
    activeRoute ? (routeQty[productId]?.[activeRoute.id] ?? '') : '';

  // Drop-in replacement for the old `setRouteQty` useState setter — updates
  // just the routeQty slot, leaving products/savedRouteIds untouched. Used by
  // the quantity input's onChange (a local edit, not a refetch).
  const setRouteQty = (updater) => {
    setData(prev => ({ ...prev, routeQty: typeof updater === 'function' ? updater(prev.routeQty) : updater }));
  };

  return { getDisplayQty, getInputVal, setRouteQty };
}
