import { CalendarDays, X } from 'lucide-react';
import { PAYMENT_MODES } from '../../../utils/constants';

export default function HistoryFilters({
  history,
  today,
}) {
  return (
    history.filterPanel.isOpen && (
      <div className="px-5 py-3 bg-emerald-50/60 border-b border-emerald-100 grid grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">From</label>
          <div className="relative">
            <CalendarDays size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="date" value={history.filterFrom} onChange={e => history.setFilterFrom(e.target.value)} max={today}
              className="w-full pl-7 pr-2 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white appearance-none min-h-[34px]" />
          </div>
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">To</label>
          <div className="relative">
            <CalendarDays size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="date" value={history.filterTo} onChange={e => history.setFilterTo(e.target.value)} max={today}
              className="w-full pl-7 pr-2 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white appearance-none min-h-[34px]" />
          </div>
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Mode</label>
          <select value={history.filterMode} onChange={e => history.setFilterMode(e.target.value)}
            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white">
            <option value="">All</option>
            {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">Reference</label>
          <div className="relative">
            <input type="text" value={history.filterRef} onChange={e => history.setFilterRef(e.target.value)} placeholder="Search…"
              className="w-full pl-2 pr-6 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
            {history.filterRef && (
              <button onClick={() => history.setFilterRef('')} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={11} />
              </button>
            )}
          </div>
        </div>
        {history.hasFilters && (
          <button
            onClick={history.clearFilters}
            className="col-span-full text-xs text-red-600 hover:text-red-700 font-semibold text-left"
          >
            Clear all filters
          </button>
        )}
      </div>
    )
  );
}
