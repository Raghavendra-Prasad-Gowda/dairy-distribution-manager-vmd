import { DateRange, SelectFilter, PrintButton } from '../../../components/ReportFilters';
import { formatCurrency } from '../../../utils/dateUtils';
import { ChevronRight, ChevronDown } from 'lucide-react';

export default function SummaryToolbar({ stockSummaryData, shellActiveBrandId, expandableKeys, allExpanded }) {
  const { from, to, setFrom, setExpanded, setTo, routes, selectedRouteId, setSelectedRouteId, data } = stockSummaryData;
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Date row + route filter */}
      <div className="p-3 flex flex-wrap items-stretch gap-3">
        <DateRange from={from} to={to}
          onFrom={v => { setFrom(v); setExpanded(new Set()); }}
          onTo={v => { setTo(v); setExpanded(new Set()); }} />
        {routes.length > 0 && (
          <SelectFilter label="Route" value={selectedRouteId}
            onChange={v => { setSelectedRouteId(v); setExpanded(new Set()); }}>
            <option value="">All Routes</option>
            {routes.map(rt => (
              <option key={rt.id} value={rt.id}>{rt.routeNumber}</option>
            ))}
          </SelectFilter>
        )}
        {data && (
          <PrintButton
            onClick={() => {
                  const brandParam    = shellActiveBrandId ? `&brandId=${shellActiveBrandId}` : '';
                  const routeParam    = selectedRouteId ? `&routeId=${selectedRouteId}` : '';
                  const selectedRoute = routes.find(rt => String(rt.id) === String(selectedRouteId));
                  const routeNumParam = selectedRoute ? `&routeNumber=${encodeURIComponent(selectedRoute.routeNumber)}` : '';
                  window.open(`/print/stock-summary?from=${from}&to=${to}${brandParam}${routeParam}${routeNumParam}`, '_blank');
                }}
          />
        )}
      </div>

      {/* Toolbar strip — summary stats + actions */}
      {data && (() => {
        const net = data.grandTotalReceived - data.grandTotalDispatched;
        return (
          <div className="border-t border-slate-100">
            <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
              {[
                ['Received',   data.grandTotalReceived,   'text-blue-700'],
                ['Dispatched', data.grandTotalDispatched, 'text-emerald-700'],
                ['Net',        net,                       net >= 0 ? 'text-slate-800' : 'text-red-600'],
              ].map(([label, value, color]) => (
                <div key={label} className="px-2 py-2.5 min-w-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
                  <p className={`text-base sm:text-lg font-extrabold tabular-nums ${color}`}>{formatCurrency(value)}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 bg-slate-50 border-t border-slate-100 px-3 py-2 empty:hidden">
              {expandableKeys.length > 0 && (
                <button
                  onClick={() => allExpanded ? setExpanded(new Set()) : setExpanded(new Set(expandableKeys))}
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 transition"
                >
                  {allExpanded
                    ? <><ChevronRight size={14} /> Collapse All</>
                    : <><ChevronDown  size={14} /> Expand All</>}
                </button>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
