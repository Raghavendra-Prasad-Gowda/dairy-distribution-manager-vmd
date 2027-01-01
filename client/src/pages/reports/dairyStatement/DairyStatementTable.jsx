import BrandedLoader from '../../../components/ui/BrandedLoader';
import { ExpandableRow } from './ExpandableRow';
import { formatCurrency } from '../../../utils/dateUtils';

export default function DairyStatementTable({
  showTopUp,
  selectedRouteId,
  loading,
  inShell,
  brandsLoading,
  visibleRows,
  expandedRows,
  toggleRow,
  rows,
  totalTopUp,
}) {
  return (
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-emerald-700 sticky top-0 z-10">
        <tr>
          <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Date</th>
          <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Opening</th>
          <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Bill</th>
          {showTopUp && <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">Old Balance</th>}
          {!selectedRouteId && <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Paid</th>}
          {!selectedRouteId && <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Closing</th>}
          <th className="px-4 py-3 w-8" />
        </tr>
      </thead>
      <tbody className="bg-white">
        {(loading || (!inShell && brandsLoading)) ? (
          <tr><td colSpan={selectedRouteId ? 4 : (showTopUp ? 7 : 6)}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
        ) : visibleRows.length === 0 ? (
          <tr>
            <td colSpan={selectedRouteId ? 4 : (showTopUp ? 7 : 6)} className="py-12 text-center text-slate-400 text-sm">
              {selectedRouteId ? 'No receipts for this route in the selected period' : 'No data for this period'}
            </td>
          </tr>
        ) : (
          visibleRows.map(row => <ExpandableRow key={row.date} row={row} open={expandedRows.has(row.date)} onToggle={() => toggleRow(row.date)} selectedRouteId={selectedRouteId} showTopUp={showTopUp} />)
        )}
      </tbody>
      {visibleRows.length > 0 && !loading && (() => {
        const totalBill = selectedRouteId
          ? visibleRows.reduce((s, r) => s + r.receipts.filter(rc => String(rc.routeId) === String(selectedRouteId)).reduce((ss, rc) => ss + rc.amount, 0), 0)
          : rows.reduce((s, r) => s + r.stockValue + (r.depositValue ?? 0), 0);
        const totalPaid = rows.reduce((s, r) => s + r.amountPaid, 0);
        return (
          <tfoot className="sticky bottom-0 z-10">
            <tr className="bg-emerald-700">
              <td className="px-4 py-3 text-xs font-bold text-white uppercase tracking-wider">Total</td>
              <td className="px-4 py-3" />
              <td className="px-4 py-3 text-right text-xs font-bold text-white tabular-nums">{formatCurrency(totalBill)}</td>
              {showTopUp && <td className="px-4 py-3 text-right text-xs font-bold text-amber-200 tabular-nums">{formatCurrency(totalTopUp)}</td>}
              {!selectedRouteId && <td className="px-4 py-3 text-right text-xs font-bold text-white tabular-nums">{formatCurrency(totalPaid)}</td>}
              {!selectedRouteId && <td className="px-4 py-3" />}
              <td className="px-4 py-3" />
            </tr>
          </tfoot>
        );
      })()}
    </table>
  );
}
