import { ChevronsUpDown, ChevronsDownUp } from 'lucide-react';
import { Lock, LockOpen } from 'lucide-react';
import Button from '../../../components/ui/Button';

export default function SheetToolbar({
  selectedRow,
  isPastDate,
  dayFinalized,
  tableData,
  expandAll,
  collapseAll,
  setShowZeroQty,
  showZeroQty,
  canToggleLock,
  lockLoading,
  handleLockToggle,
  isDispatcher,
  isAccountant,
  openLoading,
  setOpenConfirm,
}) {
  return (
    <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-2 flex-shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <p className="text-sm font-bold text-slate-700 truncate">{selectedRow.salespersonName}</p>
        {selectedRow.dispatchId ? (
          selectedRow.isLocked
            ? <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                <Lock size={9} /> Locked
              </span>
            : selectedRow.isSubmitted
            ? <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                <Lock size={9} /> Submitted
              </span>
            : <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                Draft
              </span>
        ) : (isPastDate || dayFinalized) && (
          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
            <Lock size={9} /> No entry — locked
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {tableData.length > 1 && (
          <>
            <button
              type="button"
              onClick={expandAll}
              className="flex items-center gap-1 px-2 py-1 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:border-emerald-300 hover:text-emerald-700 transition whitespace-nowrap"
            >
              <ChevronsUpDown size={11} /> Expand
            </button>
            <button
              type="button"
              onClick={collapseAll}
              className="flex items-center gap-1 px-2 py-1 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:border-emerald-300 hover:text-emerald-700 transition whitespace-nowrap"
            >
              <ChevronsDownUp size={11} /> Collapse
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setShowZeroQty(v => !v)}
          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition whitespace-nowrap ${
            showZeroQty
              ? 'bg-slate-100 text-slate-600 border-slate-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {showZeroQty ? 'All products' : 'Entered only'}
        </button>
        {selectedRow.dispatchId ? (
          canToggleLock && (
            <Button
              size="sm"
              variant={selectedRow.isLocked ? 'soft-warning' : 'soft-info'}
              icon={selectedRow.isLocked ? LockOpen : Lock}
              loading={lockLoading}
              onClick={() => handleLockToggle(selectedRow.dispatchId, selectedRow.isLocked, selectedRow.salespersonName)}
            >
              {selectedRow.isLocked ? 'Unlock' : 'Lock'}
            </Button>
          )
        ) : (!isDispatcher && !isAccountant && (isPastDate || dayFinalized)) && (
          <Button
            size="sm"
            variant="soft-warning"
            icon={LockOpen}
            loading={openLoading}
            onClick={() => setOpenConfirm({ salespersonId: selectedRow.salespersonId, name: selectedRow.salespersonName })}
          >
            Open for Entry
          </Button>
        )}
      </div>
    </div>
  );
}
