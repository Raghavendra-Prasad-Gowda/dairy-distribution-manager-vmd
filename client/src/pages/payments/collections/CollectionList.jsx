import { Search, X } from 'lucide-react';
import BrandedLoader from '../../../components/ui/BrandedLoader';
import { getInitials } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

export default function CollectionList({ collectionSidebar }) {
  const { mobileDetail, search, setSearch, setFilter, filter, spLoading, filteredSps, selectedSpId, allBalances, setSelectedSp, setMobileDetail, salespeople, pendingCount } = collectionSidebar;
  return (
    <div className={`${mobileDetail ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-64 flex-shrink-0 border-r border-slate-200 bg-white`}>
      {/* Search + filter */}
      <div className="p-3 border-b border-slate-100 space-y-2">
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
        <div className="flex gap-1">
          {[['all', 'All'], ['pending', 'Pending'], ['cleared', 'Cleared']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`flex-1 text-xs py-1.5 rounded-lg font-semibold transition ${
                filter === val
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {spLoading ? (
          <BrandedLoader size="sm" hideBrand inlinePadY="py-8" />
        ) : filteredSps.map(sp => {
          const isSelected = sp.id === selectedSpId;
          const bal        = allBalances[sp.id];
          const closing    = bal?.closingBalance ?? 0;
          const owing      = closing > 0;
          const isCredit   = closing < 0;

          return (
            <button
              key={sp.id}
              onClick={() => { setSelectedSp(sp.id); setMobileDetail(true); }}
              className={`w-full text-left px-4 py-3 border-b border-slate-100 transition-colors ${
                isSelected
                  ? 'bg-emerald-50 border-l-4 border-l-emerald-600'
                  : 'hover:bg-slate-50 border-l-4 border-l-transparent'
              }`}
            >
              <div className="flex items-center gap-2 mb-0.5">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                  isSelected ? 'bg-emerald-600 text-white' : owing ? 'bg-red-100 text-red-600' : isCredit ? 'bg-violet-100 text-violet-600' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {getInitials(sp.name)}
                </div>
                <span className={`text-sm font-semibold flex-1 truncate ${isSelected ? 'text-emerald-700' : 'text-slate-700'}`}>
                  {sp.name}
                </span>
              </div>
              <div className="flex items-center justify-between pl-8">
                {sp.route && <p className="text-xs text-slate-400 truncate">{sp.route}</p>}
                {bal && (
                  <span className={`text-xs font-bold tabular-nums flex-shrink-0 ml-auto ${owing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'}`}>
                    {owing ? formatCurrency(closing) : isCredit ? `+${formatCurrency(Math.abs(closing))}` : '✓'}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="border-t border-slate-100 px-4 py-2 bg-slate-50">
        <p className="text-xs text-slate-500">{salespeople.length} total · {pendingCount} pending</p>
      </div>
    </div>
  );
}
