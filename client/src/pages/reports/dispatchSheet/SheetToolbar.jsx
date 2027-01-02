import { ChevronsUpDown, ChevronsDownUp } from 'lucide-react';
import EntryStatus from './EntryStatus';
import LockAction from './LockAction';

export default function SheetToolbar({ daySheet, sheetView, setShowZeroQty, showZeroQty, lockLoading, handleLockToggle, isDispatcher, openLoading, setOpenConfirm }) {
  const { isPastDate, dayFinalized, canToggleLock, isAccountant } = daySheet;
  const { selectedRow, tableData, expandAll, collapseAll } = sheetView;
  return (
    <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center justify-between gap-2 flex-shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <p className="text-sm font-bold text-slate-700 truncate">{selectedRow.salespersonName}</p>
        <EntryStatus row={selectedRow} lockedWithoutEntry={isPastDate || dayFinalized} />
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
        <LockAction
          row={selectedRow}
          canToggleLock={canToggleLock}
          canOpen={!isDispatcher && !isAccountant && (isPastDate || dayFinalized)}
          lockLoading={lockLoading}
          openLoading={openLoading}
          handleLockToggle={handleLockToggle}
          setOpenConfirm={setOpenConfirm}
        />
      </div>
    </div>
  );
}
