import { ListOrdered } from 'lucide-react';
import { ROUTE_COLORS } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

export default function RouteBreakdown({
  breakdown,
  balance,
  today,
  setPaymentPrefill,
}) {
  return (
    breakdown && breakdown.length > 0 && (() => {
      const routeTotal   = breakdown.reduce((s, r) => s + r.totalAmount, 0);
      const depositValue = Number(balance?.depositValue ?? 0);
      const grandTotal   = routeTotal + depositValue;
      return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100">
            <ListOrdered size={14} className="text-emerald-600" />
            <span className="text-sm font-semibold text-slate-700">
              Route Breakdown — {new Date(today + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
          </div>
          <div className="px-4 py-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase tracking-wide border-b border-slate-100">
                  <th className="text-left py-1.5 font-semibold">Route</th>
                  <th className="text-right py-1.5 font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((row, i) => {
                  const c = ROUTE_COLORS[i % ROUTE_COLORS.length];
                  return (
                    <tr key={row.routeId} className={`${c.bg} border-b border-white`}>
                      <td className={`py-1.5 px-2 text-xs font-semibold ${c.text} flex items-center gap-1.5`}>
                        <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${c.dot}`} />
                        {row.routeNumber}
                      </td>
                      <td className={`py-1.5 px-2 text-right font-mono text-xs tabular-nums font-semibold ${c.text}`}>{formatCurrency(row.totalAmount)}</td>
                    </tr>
                  );
                })}
                {depositValue > 0 && (
                  <>
                    <tr>
                      <td colSpan={2} className="pt-3 pb-1 px-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wide">Deposit</span>
                          <div className="flex-1 h-px bg-orange-100" />
                          <span className="text-[10px] font-bold text-orange-500 uppercase tracking-wide">Amount</span>
                        </div>
                      </td>
                    </tr>
                    <tr className="bg-orange-50">
                      <td className="py-1.5 px-2 text-xs font-semibold text-orange-700 flex items-center gap-1.5">
                        <span className="inline-block w-2 h-2 rounded-full flex-shrink-0 bg-orange-400" />
                        Based on today's crate receipts
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono text-xs tabular-nums font-semibold text-orange-700">{formatCurrency(depositValue)}</td>
                    </tr>
                  </>
                )}
              </tbody>
              <tfoot>
                <tr className="font-bold text-slate-900">
                  <td className="pt-2 text-xs">Total</td>
                  <td className="pt-2 text-right font-mono text-xs tabular-nums text-emerald-700">{formatCurrency(grandTotal)}</td>
                </tr>
              </tfoot>
            </table>
            {Number(balance?.closingBalance ?? 0) > 0 && (() => {
              const payAmount = Math.min(grandTotal, Number(balance.closingBalance));
              return (
                <button
                  onClick={() => setPaymentPrefill({ amount: String(payAmount.toFixed(2)), paymentDate: today, paymentMode: 'RTGS', reference: '' })}
                  className="mt-3 w-full ddm-btn-primary text-xs justify-center"
                >
                  Pay Today's Bill — {formatCurrency(payAmount)}
                </button>
              );
            })()}
          </div>
        </div>
      );
    })()
  );
}
