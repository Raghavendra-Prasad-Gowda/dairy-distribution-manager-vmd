import { ROUTE_COLORS } from './shared';
import { formatCurrency } from '../../../utils/dateUtils';
import { Search, X, ChevronsUpDown, ChevronsDownUp, Save, Lock } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import Button from '../../../components/ui/Button';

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
  return (
    products.length > 0 && hasRoutes && (
      <div className="mx-4 mt-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">

        {/* Route summary cards — equal-width grid, always same height */}
        {(() => {
          const n = routes.length;
          const gridClass =
            n === 1 ? 'grid-cols-1' :
            n === 2 ? 'grid-cols-2' :
            n === 3 ? 'grid-cols-3' :
            n === 4 ? 'grid-cols-2 sm:grid-cols-4' :
                      'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';
          // Check if ANY route has crate data — if so all cards show that row
          const showCratesRow = routeSummary.some(s => s.crateType && s.crates > 0);
          return (
            <div className={`grid ${gridClass} gap-2 px-3 pt-3 pb-3`}>
              {routeSummary.map((s, ri) => {
                const color    = ROUTE_COLORS[ri % ROUTE_COLORS.length];
                const isActive = ri === activeRouteIdx;
                const hasData  = s.units > 0;
                const crateVal = s.crateType && s.crates > 0
                  ? `${Number.isInteger(s.crates) ? s.crates : s.crates.toFixed(2)} ${s.crateType.charAt(0).toUpperCase() + s.crateType.slice(1)}${s.crates !== 1 ? 's' : ''}`
                  : null;
                return (
                  <button
                    key={s.routeId}
                    onClick={() => setActiveRouteIdx(ri)}
                    className={`text-left rounded-xl px-3.5 py-3 border-2 transition-all ${
                      isActive
                        ? color.pill
                        : hasData
                          ? 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                          : 'border-dashed border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className={`text-sm font-extrabold tracking-tight mb-2.5 ${isActive ? 'text-white' : 'text-slate-700'}`}>
                      Route {s.routeNumber}
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[11px] ${isActive ? 'text-white/70' : 'text-slate-400'}`}>Total Units</span>
                        <span className={`text-sm font-bold tabular-nums ${isActive ? 'text-white' : 'text-slate-800'}`}>
                          {hasData ? s.units : <span className="text-slate-300">—</span>}
                        </span>
                      </div>
                      {showCratesRow && (
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-[11px] ${isActive ? 'text-white/70' : 'text-slate-400'}`}>Total Crates</span>
                          <span className={`text-sm font-bold tabular-nums ${isActive ? 'text-white' : 'text-amber-600'}`}>
                            {crateVal ?? <span className={isActive ? 'text-white/30' : 'text-slate-300'}>—</span>}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[11px] ${isActive ? 'text-white/70' : 'text-slate-400'}`}>Total Amount</span>
                        <span className={`text-sm font-bold tabular-nums ${isActive ? 'text-white' : 'text-emerald-700'}`}>
                          {hasData ? formatCurrency(s.amount) : <span className={isActive ? 'text-white/30' : 'text-slate-300'}>—</span>}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })()}

        {/* Row 3: Search + Expand/Collapse + Save */}
        <div className="border-t border-slate-100 px-3 py-2 flex items-center gap-2">

          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search product or category…"
              className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent placeholder:text-slate-300"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={13} />
              </button>
            )}
          </div>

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

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={dateLocked || saving || loading || !activeRoute || (displayTotalUnits === 0 && !savedRouteIds.has(activeRoute?.id))}
            className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold px-4 py-1.5 rounded-xl transition text-sm shadow-sm whitespace-nowrap"
          >
            {saving ? <TumblerSpinner size={14} /> : <Save size={14} />}
            {saving ? 'Saving…' : `Save Route ${activeRoute?.routeNumber ?? '—'}`}
          </button>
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
