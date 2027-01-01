import { Filter, Search, X } from 'lucide-react';
import HistoryFilters from './HistoryFilters';
import HistoryTable from './HistoryTable';
import HistoryPager from './HistoryPager';

export default function PaymentHistory({
  history,
  payments,
  today,
  isAccountant,
  openEdit,
  openDelete,
}) {
  return (
    <div className="lg:col-span-2 order-2 lg:order-2">
      <div className="ddm-card overflow-hidden">

        {/* Header + search + filter toggle */}
        <div className="px-4 py-3 bg-white border-b border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              Payment History
              {(history.hasSearch || history.hasFilters) && history.filteredPayments.length !== payments.length && (
                <span className="ml-2 text-xs font-normal text-slate-400">
                  ({history.filteredPayments.length} of {payments.length})
                </span>
              )}
            </h3>
            <button
              onClick={history.filterPanel.toggle}
              className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition ${
                history.filterPanel.isOpen || history.hasFilters
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-white text-slate-500 border border-slate-200 hover:border-emerald-300 hover:text-emerald-600'
              }`}
            >
              <Filter size={12} />
              Filter
              {history.hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />}
            </button>
          </div>
          {/* Quick search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={history.searchQuery}
              onChange={e => history.setSearchQuery(e.target.value)}
              placeholder="Search by amount, mode, reference, date…"
              className="w-full pl-8 pr-8 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-slate-50 placeholder:text-slate-400"
            />
            {history.hasSearch && (
              <button onClick={() => history.setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Filter controls */}
        {<HistoryFilters history={history} today={today} />}

        {payments.length === 0 ? (
          <div className="text-center py-14 text-slate-400 text-sm">No payments recorded yet</div>
        ) : history.filteredPayments.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">No payments match the current filters</div>
        ) : (
          <>
            <HistoryTable
              history={history}
              isAccountant={isAccountant}
              openEdit={openEdit}
              openDelete={openDelete}
            />
            {<HistoryPager history={history} />}
          </>
        )}
      </div>
    </div>
  );
}
