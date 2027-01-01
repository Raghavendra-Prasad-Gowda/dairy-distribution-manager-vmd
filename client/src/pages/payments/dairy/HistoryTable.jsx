import { formatCurrency } from '../../../utils/dateUtils';
import { numberToWords } from '../../../utils/numberToWords';
import { MODE_COLORS } from './format';
import { Pencil, Trash2 } from 'lucide-react';

export default function HistoryTable({
  history,
  isAccountant,
  openEdit,
  openDelete,
}) {
  return (
    <div className="table-scroll table-pin table-pin-compact">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-emerald-700">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Date</th>
            <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Amount</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Amount in Words</th>
            <th className="px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Mode</th>
            <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Reference</th>
            <th className="px-4 py-3 w-20" />
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-100">
          {history.pagedPayments.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
              <td className="px-4 py-3 text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap" style={{ verticalAlign: 'top' }}>
                {new Date(p.paymentDate?.slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              </td>
              <td className="px-4 py-3 text-right text-sm font-bold text-emerald-700 tabular-nums whitespace-nowrap" style={{ verticalAlign: 'top' }}>
                {formatCurrency(p.amount)}
              </td>
              <td className="px-4 py-3 text-xs text-slate-500 italic" style={{ verticalAlign: 'top' }}>
                <div className="max-w-[200px]">{numberToWords(p.amount)}</div>
              </td>
              <td className="px-4 py-3 text-center whitespace-nowrap" style={{ verticalAlign: 'top' }}>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${MODE_COLORS[p.paymentMode] ?? 'bg-slate-100 text-slate-600'}`}>
                  {p.paymentMode || 'Cash'}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-slate-400" style={{ verticalAlign: 'top' }}>
                <div className="max-w-[8rem] truncate">{p.reference || <span className="text-slate-300">—</span>}</div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap" style={{ verticalAlign: 'top' }}>
                {(!isAccountant || p.canModify) && (
    <div className="flex items-center justify-center gap-1">
                  <button onClick={() => openEdit(p)} className="p-1.5 text-emerald-600 hover:text-white hover:bg-emerald-600 rounded-lg transition" title="Edit">
                    <Pencil size={12} />
                  </button>
                  <button onClick={() => openDelete(p)} className="p-1.5 text-red-400 hover:text-white hover:bg-red-500 rounded-lg transition" title="Delete">
                    <Trash2 size={12} />
                  </button>
                </div>
    )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
