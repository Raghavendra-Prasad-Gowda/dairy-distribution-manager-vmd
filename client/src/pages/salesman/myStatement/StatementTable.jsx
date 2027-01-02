import { ChevronRight, ChevronDown } from 'lucide-react';
import { ExpandableRow } from './ExpandableRow';
import { formatCurrency } from '../../../utils/dateUtils';

export default function StatementTable({ statementRows, totalGiven, totalCollected, isOwing, isCredit, closingBalance }) {
  const { rows, expandableIndices, allExpanded, collapseAll, expandAll, expandedRows, toggleRow } = statementRows;
  return (
    <div className="hidden md:block bg-white border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white">Account Statement</h2>
          <p className="text-xs text-slate-400">
            {rows.length} day{rows.length !== 1 ? 's' : ''} · click a row to see details
          </p>
        </div>
        {expandableIndices.length > 0 && (
          <button
            onClick={allExpanded ? collapseAll : expandAll}
            className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition whitespace-nowrap flex-shrink-0"
          >
            {allExpanded
              ? <><ChevronRight size={13} /> Collapse All</>
              : <><ChevronDown  size={13} /> Expand All</>}
          </button>
        )}
      </div>
      <div className="overflow-auto max-h-[60vh] table-pin table-pin-compact">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-emerald-700 sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Opening</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Billed</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Paid</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Balance</th>
              <th className="px-4 py-3 w-8" />
            </tr>
          </thead>
          <tbody className="bg-white">
            {rows.map((row, i) => (
              <ExpandableRow
                key={i}
                row={row}
                open={expandedRows.has(i)}
                onToggle={() => toggleRow(i)}
              />
            ))}
          </tbody>
          <tfoot className="sticky bottom-0 z-10">
            <tr>
              <td className="px-4 py-3 bg-slate-700 text-left text-xs font-bold text-white uppercase tracking-wider">Totals</td>
              <td className="px-4 py-3 bg-slate-700 text-right text-xs text-slate-400">—</td>
              <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-blue-300 tabular-nums">
                {formatCurrency(totalGiven)}
              </td>
              <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-emerald-300 tabular-nums">
                {formatCurrency(totalCollected)}
              </td>
              <td className={`px-4 py-3 bg-slate-700 text-right text-xs font-bold tabular-nums ${
                isOwing ? 'text-red-300' : isCredit ? 'text-violet-300' : 'text-emerald-300'
              }`}>
                {formatCurrency(closingBalance)}
              </td>
              <td className="px-4 py-3 bg-slate-700" />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
