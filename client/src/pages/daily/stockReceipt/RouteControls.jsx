import RouteCards from './RouteCards';
import ProductSearch from './ProductSearch';
import SaveRouteButton from './SaveRouteButton';
import SubmitBar from './SubmitBar';
import ExpandCollapse from './ExpandCollapse';
import LockNote from './LockNote';

export default function RouteControls({
  routeSummary,
  displayTotalUnits,
  routeList,
  stockLock,
  stockEntries,
  rowNavigation,
  stockSave,
  hasRoutes,
  search,
  setSearch,
  activeRoute,
  canSubmit,
  requestSubmit,
}) {
  const { routes, activeRouteIdx, setActiveRouteIdx } = routeList;
  const { dateLocked, submitted, isAccountant, lockSaving } = stockLock;
  const { products, loading, savedRouteIds } = stockEntries;
  const { groupedData, expandAll, collapseAll } = rowNavigation;
  const { handleSave, saving } = stockSave;
  const nothingToSave = displayTotalUnits === 0 && !savedRouteIds.has(activeRoute?.id);
  return (
    products.length > 0 && hasRoutes && (
      <div className="mx-4 mt-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">

        <RouteCards
          routes={routes}
          routeSummary={routeSummary}
          activeRouteIdx={activeRouteIdx}
          onSelect={setActiveRouteIdx}
        />

        {/* Row 3: Search + Expand/Collapse + Save */}
        <div className="border-t border-slate-100 px-3 py-2 flex items-center gap-2">

          <ProductSearch search={search} setSearch={setSearch} />

          {groupedData.length > 1 && <ExpandCollapse expandAll={expandAll} collapseAll={collapseAll} />}

          <SaveRouteButton
            onClick={handleSave}
            disabled={dateLocked || saving || loading || !activeRoute || nothingToSave}
            saving={saving}
            routeNumber={activeRoute?.routeNumber}
          />
          {dateLocked && <LockNote submitted={submitted} />}
        </div>

        {isAccountant && (
          <SubmitBar submitted={submitted} loading={lockSaving} disabled={!canSubmit || saving || loading} onClick={requestSubmit} />
        )}

      </div>
    )
  );
}
