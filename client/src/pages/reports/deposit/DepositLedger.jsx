import { ChevronDown, ChevronRight } from 'lucide-react';
import DepositHead from './DepositHead';
import DepositBody from './DepositBody';
import DepositFooter from './DepositFooter';

export default function DepositLedger({
  data,
  daysWithDeposit,
  depositRows,
  allCollapsed,
  expandAll,
  collapseAll,
  from,
  collapsed,
  toggleRow,
  isSuperAdmin,
  setDeleteTopUpTarget,
}) {
  return (
    data.rows.length === 0 && !(data.openingDeposit > 0) ? (
      <div className="mx-4 mt-4 bg-white rounded-2xl border border-slate-200 px-5 py-10 text-center text-slate-400 text-sm">
        No stock receipts found for this period.
      </div>
    ) : (
      <div className="mx-4 mt-4 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">Deposit Details</h2>
            <p className="text-xs text-slate-400">
              {daysWithDeposit} day{daysWithDeposit !== 1 ? 's' : ''} with deposit · tap a date row to expand
            </p>
          </div>
          {depositRows.length > 0 && (
            <button
              onClick={allCollapsed ? expandAll : collapseAll}
              className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition whitespace-nowrap flex-shrink-0"
            >
              {allCollapsed
                ? <><ChevronDown  size={13} /> Expand All</>
                : <><ChevronRight size={13} /> Collapse All</>
              }
            </button>
          )}
        </div>
        <div className="table-scroll table-pin table-pin-compact">
          <table className="w-full text-sm border-separate border-spacing-0" style={{ minWidth: 520 }}>
                <DepositHead />
                <DepositBody
                  data={data}
                  from={from}
                  collapsed={collapsed}
                  toggleRow={toggleRow}
                  isSuperAdmin={isSuperAdmin}
                  setDeleteTopUpTarget={setDeleteTopUpTarget}
                />
                <DepositFooter daysWithDeposit={daysWithDeposit} data={data} />
              </table>
        </div>
      </div>
    )
  );
}
