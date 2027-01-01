import { Search, X } from 'lucide-react';
import { ALL, toneFor, getInitials } from './shared';
import { formatCurrency } from '../../../utils/dateUtils';

export default function ProfitSidebar({
  search,
  setSearch,
  setSelected,
  selected,
  totalTone,
  totals,
  filtered,
}) {
  return (
    <div className="flex flex-col w-64 flex-shrink-0 border-r border-slate-200 bg-white">
      <div className="p-3 border-b border-slate-100">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name or route…"
            className="w-full pl-8 pr-7 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-slate-50"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Overall roll-up, pinned above the roster */}
        <button
          onClick={() => setSelected(ALL)}
          className={`w-full text-left px-4 py-3 border-b border-slate-100 transition-colors ${
            selected === ALL
              ? 'bg-emerald-50 border-l-4 border-l-emerald-600'
              : 'hover:bg-slate-50 border-l-4 border-l-transparent'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`text-sm font-bold ${selected === ALL ? 'text-emerald-700' : 'text-slate-700'}`}>
              All Salespeople
            </span>
            <span className={`text-xs font-bold tabular-nums ${totalTone.text}`}>
              {formatCurrency(totals.profit)}
            </span>
          </div>
        </button>

        {filtered.map(sp => {
          const isSelected = sp.salespersonId === selected;
          const tone = toneFor(sp.profit);
          return (
            <button
              key={sp.salespersonId}
              onClick={() => setSelected(sp.salespersonId)}
              className={`w-full text-left px-4 py-3 border-b border-slate-100 transition-colors ${
                isSelected
                  ? 'bg-emerald-50 border-l-4 border-l-emerald-600'
                  : 'hover:bg-slate-50 border-l-4 border-l-transparent'
              }`}
            >
              <div className="flex items-center gap-2 mb-0.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                  isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {getInitials(sp.name)}
                </div>
                <span className={`text-sm font-semibold flex-1 truncate ${isSelected ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {sp.name}
                </span>
                {/* Listed because they were dispatched to in this range;
                    their figures are part of the totals above. */}
                {sp.isActive === false && (
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-full flex-shrink-0">
                    Inactive
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between pl-8">
                {sp.route && <p className="text-xs text-slate-400 truncate">{sp.route}</p>}
                <span className={`text-xs font-bold tabular-nums flex-shrink-0 ml-auto ${tone.text}`}>
                  {formatCurrency(sp.profit)}
                </span>
              </div>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No salespeople match</p>
        )}
      </div>
    </div>
  );
}
