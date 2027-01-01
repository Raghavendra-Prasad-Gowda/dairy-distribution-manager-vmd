import { formatCurrency } from '../../../utils/dateUtils';

export default function DepositFooter({
  daysWithDeposit,
  data,
}) {
  return (
    <tfoot>
      <tr>
        <td colSpan={4} className="bg-emerald-800 px-3 py-3 text-xs font-bold text-white border-r border-emerald-700">
          <span className="sticky left-3 inline-block">TOTAL — {daysWithDeposit} days with deposit</span>
        </td>
        <td className="bg-emerald-800 px-3 py-3 text-right border-r border-emerald-700">
          <span className="text-sm font-bold text-amber-300 tabular-nums">{formatCurrency(data.totalDeposit)}</span>
        </td>
        <td className="bg-emerald-800 px-3 py-3 text-right">
          <span className="text-sm font-bold text-amber-300 tabular-nums">{formatCurrency(data.totalDeposit)}</span>
        </td>
      </tr>
    </tfoot>
  );
}
