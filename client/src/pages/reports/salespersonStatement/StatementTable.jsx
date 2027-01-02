import { ChevronRight, ChevronDown } from 'lucide-react';
import BrandedLoader from '../../../components/ui/BrandedLoader';
import { ExpandableRow } from './ExpandableRow';
import { formatCurrency } from '../../../utils/dateUtils';

export default function StatementTable({ statementData, showTopUp, totalGiven, totalTopUp, totalCollected, closingBalance }) {
  const { rows, expandableIndices, allExpanded, collapseAll, expandAll, loading, expandedRows, toggleRow } = statementData;
  return (
    <div className="ddm-card overflow-hidden">
      <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white">Account Statement</h2>
          <p className="text-xs text-slate-400">
            {rows.length} day{rows.length !== 1 ? 's' : ''} · tap a row to see dispatch &amp; collection details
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
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Given</th>
              {showTopUp && <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">Old Balance</th>}
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Collected</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Due</th>
              <th className="px-4 py-3 w-8" />
            </tr>
          </thead>
          <tbody className="bg-white">
            {loading ? (
              <tr><td colSpan={showTopUp ? 7 : 6}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={showTopUp ? 7 : 6} className="py-12 text-center text-slate-400 text-sm">No data for this period</td>
              </tr>
            ) : (
              rows.map((row, i) => <ExpandableRow key={i} row={row} open={expandedRows.has(i)} onToggle={() => toggleRow(i)} showTopUp={showTopUp} />)
            )}
          </tbody>
          {rows.length > 0 && (
            <tfoot className="sticky bottom-0 z-10">
              <tr>
                <td className="px-4 py-3 bg-slate-700 text-xs font-bold text-white uppercase tracking-wider">Totals</td>
                <td className="px-4 py-3 bg-slate-700 text-right text-xs text-slate-400">—</td>
                <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-blue-300 tabular-nums">{formatCurrency(totalGiven)}</td>
                {showTopUp && <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-amber-300 tabular-nums">{formatCurrency(totalTopUp)}</td>}
                <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-emerald-300 tabular-nums">{formatCurrency(totalCollected)}</td>
                <td className={`px-4 py-3 bg-slate-700 text-right text-xs font-bold tabular-nums ${closingBalance > 0 ? 'text-red-300' : closingBalance < 0 ? 'text-violet-300' : 'text-emerald-300'}`}>
                  {formatCurrency(closingBalance)}
                </td>
                <td className="px-4 py-3 bg-slate-700" />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
