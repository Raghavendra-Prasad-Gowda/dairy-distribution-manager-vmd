import DepositDay from './DepositDay';
import { parseLocalDate, formatCurrency } from '../../../utils/dateUtils';

export default function DepositBody({
  data,
  from,
  collapsed,
  toggleRow,
  isSuperAdmin,
  setDeleteTopUpTarget,
}) {
  return (
    <tbody className="bg-white">
      {data.openingDeposit > 0 && (
        <tr className="border-b border-slate-100 bg-slate-50">
          <td colSpan={5} className="px-3 py-2 text-xs font-semibold text-slate-500 border-r border-slate-100">
            <span className="sticky left-3 inline-block">Opening deposit carried forward (before {parseLocalDate(from).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })})</span>
          </td>
          <td className="px-3 py-2 text-right">
            <span className="text-xs tabular-nums font-bold text-slate-600">{formatCurrency(data.openingDeposit)}</span>
          </td>
        </tr>
      )}
      {data.rows.map((row) => (
        <DepositDay
          key={row.date}
          row={row}
          isCollapsed={collapsed.has(row.date)}
          toggleRow={toggleRow}
          isSuperAdmin={isSuperAdmin}
          setDeleteTopUpTarget={setDeleteTopUpTarget}
        />
      ))}
    </tbody>
  );
}
