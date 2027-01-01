import { Filter } from 'lucide-react';
import HistoryFilters from './HistoryFilters';
import HistoryTable from './HistoryTable';
import HistoryPager from './HistoryPager';

export default function CollectionHistory({
  history,
  payments,
  today,
  isAccountant,
  openEdit,
  openDelete,
}) {
  return (
    <div className="lg:col-span-3">
      <div className="ddm-card overflow-hidden">

        {/* Header + filter toggle */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200">
          <h3 className="font-bold text-slate-800 text-sm">
            Collection History
            {history.filteredPayments.length !== payments.length && (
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

        {/* Filter controls */}
        {<HistoryFilters history={history} today={today} />}

        {payments.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">No collections recorded yet</div>
        ) : history.filteredPayments.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">No records match the current filters</div>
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
