import { formatCurrency } from '../../../utils/dateUtils';
import { formatQty } from '../../../utils/format';

export default function GrandTotalBar({
  selectedRow,
  tableTotals,
}) {
  return (
    <div className="flex-shrink-0 bg-white border-t-2 border-emerald-200 px-4 py-3 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Grand Total</p>
        <p className="text-xs text-slate-500 mt-0.5 truncate">
          {selectedRow.salespersonName}
          {tableTotals.qty > 0 && <span className="font-semibold text-emerald-600"> · {tableTotals.qty} units</span>}
          {tableTotals.crates > 0 && <span className="font-semibold text-amber-600"> · {formatQty(tableTotals.crates)} crates</span>}
        </p>
      </div>
      <p className="text-lg font-extrabold text-emerald-700 tabular-nums flex-shrink-0">
        {formatCurrency(selectedRow.totalAmount)}
      </p>
    </div>
  );
}
