import { PRODUCT_COL_MIN_WIDTH } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/dateUtils';

export default function SummaryFooter({
  grandHasCrates,
  grandTotalCrates,
  productSummary,
  grandTotalLiters,
  grandHasKgs,
  grandTotalKgs,
}) {
  return (
    <tfoot>
      <tr className="bg-slate-800">
        <td
          className="sticky left-0 z-[1] bg-slate-800 px-4 py-3 text-xs font-bold text-slate-300 uppercase tracking-wider"
          style={{ minWidth: PRODUCT_COL_MIN_WIDTH }}
        >
          Grand Total
        </td>
        <td className="bg-slate-800 border-r border-slate-600" />
        <td className="px-3 py-3 text-center text-xs font-bold text-white tabular-nums border-r border-slate-600">
          {grandHasCrates
            ? (Number.isInteger(grandTotalCrates) ? grandTotalCrates : grandTotalCrates.toFixed(2))
            : <span className="text-slate-500">—</span>}
        </td>
        <td className="px-3 py-3 text-center text-xs font-bold text-white tabular-nums border-r border-slate-600">
          {productSummary.reduce((s, b) => s + b.totalQty, 0)}
        </td>
        <td className="px-3 py-3 text-center text-xs font-bold text-white tabular-nums border-r border-slate-600">
          {grandTotalLiters != null
            ? (Number.isInteger(grandTotalLiters) ? grandTotalLiters : grandTotalLiters.toFixed(2))
            : <span className="text-slate-500">—</span>}
        </td>
        <td className="px-3 py-3 text-center text-xs font-bold text-white tabular-nums border-r border-slate-600">
          {grandHasKgs && grandTotalKgs != null
            ? (Number.isInteger(grandTotalKgs) ? grandTotalKgs : grandTotalKgs.toFixed(2))
            : <span className="text-slate-500">—</span>}
        </td>
        <td className="px-3 py-3 text-center text-slate-500 border-r border-slate-600">—</td>
        <td className="px-3 py-3 text-center text-sm font-extrabold text-white tabular-nums">
          {formatCurrency(productSummary.reduce((s, b) => s + b.totalValue, 0))}
        </td>
      </tr>
    </tfoot>
  );
}
