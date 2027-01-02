import { ROUTE_COLORS } from './shared';
import { formatCurrency } from '../../../utils/dateUtils';
import { formatQty } from '../../../utils/format';

const GRID_BY_COUNT = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-2 sm:grid-cols-4' };

function crateText({ crateType, crates }) {
  if (!crateType || !(crates > 0)) return null;
  const count = formatQty(crates);
  const name = crateType.charAt(0).toUpperCase() + crateType.slice(1);
  return `${count} ${name}${crates !== 1 ? 's' : ''}`;
}

function cardClass(isActive, hasData, color) {
  if (isActive) return color.pill;
  return hasData
    ? 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
    : 'border-dashed border-slate-200 bg-white hover:border-slate-300';
}

// One "label … value" line; the value is a dash when there is nothing to show.
function Stat({ label, value, colour, isActive }) {
  return (
    <div className="flex items-center justify-between gap-1">
      <span className={`text-[11px] ${isActive ? 'text-white/70' : 'text-slate-400'}`}>{label}</span>
      <span className={`text-sm font-bold tabular-nums ${isActive ? 'text-white' : colour}`}>
        {value ?? <span className={isActive ? 'text-white/30' : 'text-slate-300'}>—</span>}
      </span>
    </div>
  );
}

function RouteCard({ summary: s, color, isActive, showCratesRow, onClick }) {
  const hasData = s.units > 0;
  return (
    <button
      onClick={onClick}
      className={`text-left rounded-xl px-3.5 py-3 border-2 transition-all ${cardClass(isActive, hasData, color)}`}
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
        {showCratesRow && <Stat label="Total Crates" value={crateText(s)} colour="text-amber-600" isActive={isActive} />}
        <Stat label="Total Amount" value={hasData ? formatCurrency(s.amount) : null} colour="text-emerald-700" isActive={isActive} />
      </div>
    </button>
  );
}

/** Route summary cards — equal-width grid, always the same height. */
export default function RouteCards({ routes, routeSummary, activeRouteIdx, onSelect }) {
  const gridClass = GRID_BY_COUNT[routes.length] ?? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';
  // If ANY route has crate data, every card shows that row.
  const showCratesRow = routeSummary.some(s => s.crateType && s.crates > 0);
  return (
    <div className={`grid ${gridClass} gap-2 px-3 pt-3 pb-3`}>
      {routeSummary.map((s, ri) => (
        <RouteCard
          key={s.routeId}
          summary={s}
          color={ROUTE_COLORS[ri % ROUTE_COLORS.length]}
          isActive={ri === activeRouteIdx}
          showCratesRow={showCratesRow}
          onClick={() => onSelect(ri)}
        />
      ))}
    </div>
  );
}
