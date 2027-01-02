import { ChevronsUpDown, ChevronsDownUp, Lock } from 'lucide-react';
import Button from '../../../components/ui/Button';
import RouteCards from './RouteCards';
import ProductSearch from './ProductSearch';
import SaveRouteButton from './SaveRouteButton';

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

          {/* Expand / Collapse */}
          {groupedData.length > 1 && (
            <>
              <button onClick={expandAll} className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:border-emerald-300 hover:text-emerald-700 transition whitespace-nowrap">
                <ChevronsUpDown size={12} /> Expand
              </button>
              <button onClick={collapseAll} className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:border-emerald-300 hover:text-emerald-700 transition whitespace-nowrap">
                <ChevronsDownUp size={12} /> Collapse
              </button>
            </>
          )}

          <SaveRouteButton
            onClick={handleSave}
            disabled={dateLocked || saving || loading || !activeRoute || nothingToSave}
            saving={saving}
            routeNumber={activeRoute?.routeNumber}
          />
          {dateLocked && (
            <span className="text-xs font-semibold text-amber-700 whitespace-nowrap">
              {submitted ? 'Submitted' : 'Locked'} — ask an admin to unlock this date
            </span>
          )}
        </div>

        {/* Accountant only. Always in place (disabled when it can't be used) so it doesn't come and go
            while a new date loads. */}
        {isAccountant && (
          <div className="border-t border-slate-100 px-3 py-2 flex justify-end">
            <Button size="sm" variant="solid-amber" icon={Lock} loading={lockSaving} disabled={!canSubmit || saving || loading} onClick={requestSubmit}>
              {submitted ? 'Submitted' : 'Finalise & Submit'}
            </Button>
          </div>
        )}

      </div>
    )
  );
}
