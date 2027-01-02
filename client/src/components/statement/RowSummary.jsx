import { parseLocalDate, formatCurrency } from '../../utils/dateUtils';
import { ChevronDown, ChevronRight } from 'lucide-react';

const CELL = 'px-4 py-2.5 text-right text-xs tabular-nums whitespace-nowrap';

function closingColour(balance) {
  if (balance > 0) return 'text-red-600';
  return balance < 0 ? 'text-violet-600' : 'text-emerald-600';
}

/** One date of a dairy or salesperson statement; `bill` is what that day's stock cost. */
export function RowSummary({ row, open, onToggle, bill, routeOnly, showTopUp }) {
  const topUp = Number(row.topUpAmount ?? 0);
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <tr
      className="hover:bg-slate-50/60 transition-colors cursor-pointer border-b border-slate-100"
      onClick={onToggle}
    >
      <td className="px-4 py-2.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
        {parseLocalDate(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
      </td>
      <td className={`${CELL} text-slate-500`}>{formatCurrency(row.openingBalance)}</td>
      <td className={`${CELL} text-blue-600`}>{formatCurrency(bill)}</td>
      {showTopUp && (
        <td className={`${CELL} text-amber-600`}>
          {topUp !== 0 ? formatCurrency(topUp) : <span className="text-slate-300">—</span>}
        </td>
      )}
      {!routeOnly && <td className={`${CELL} text-emerald-600`}>{formatCurrency(row.amountPaid)}</td>}
      {!routeOnly && (
        <td className={`${CELL} font-bold ${closingColour(row.closingBalance)}`}>
          {formatCurrency(row.closingBalance)}
        </td>
      )}
      <td className="px-4 py-2.5 text-right text-slate-400">
        <Chevron size={13} className="ml-auto" />
      </td>
    </tr>
  );
}
