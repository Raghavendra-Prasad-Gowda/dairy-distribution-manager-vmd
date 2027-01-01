import { toneFor } from './shared';
import { parseLocalDate, formatCurrency } from '../../../utils/dateUtils';

/** Day-by-day movement across every salesman. */
export function OverallPanel({ daily, totals }) {
  if (daily.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-10 text-center text-slate-400 text-sm">
        No stock was dispatched in this period.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3 bg-slate-700">
        <h2 className="text-sm font-bold text-white">Daily Profit &amp; Loss</h2>
        <p className="text-xs text-slate-400">{daily.length} day{daily.length !== 1 ? 's' : ''} with dispatches</p>
      </div>
      <div className="table-scroll table-pin table-pin-compact">
        <table className="w-full text-sm" style={{ minWidth: 560 }}>
          <thead>
            <tr>
              {['Date', 'Cost of Goods Dispatched', 'Revenue (Billed to Salesmen)', 'Profit/Loss', 'Margin'].map(h => (
                <th key={h} className="bg-emerald-700 px-3 py-2.5 text-center text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {daily.map(d => {
              const tone = toneFor(d.profit);
              return (
                <tr key={d.date} className={`border-b border-slate-100 ${d.profit < 0 ? 'bg-red-50/40' : ''}`}>
                  <td className="px-3 py-2.5 text-center text-xs font-semibold text-slate-700 whitespace-nowrap">
                    {parseLocalDate(d.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', weekday: 'short' })}
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs tabular-nums text-slate-600">{formatCurrency(d.cost)}</td>
                  <td className="px-3 py-2.5 text-center text-xs tabular-nums text-slate-600">{formatCurrency(d.revenue)}</td>
                  <td className={`px-3 py-2.5 text-center text-xs tabular-nums font-bold ${tone.text}`}>{formatCurrency(d.profit)}</td>
                  <td className={`px-3 py-2.5 text-center text-xs tabular-nums font-bold ${tone.text}`}>{d.marginPct}%</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-xs font-bold text-white"><span className="sticky left-3 inline-block">TOTAL</span></td>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-xs font-bold text-white tabular-nums">{formatCurrency(totals.cost)}</td>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-xs font-bold text-white tabular-nums">{formatCurrency(totals.revenue)}</td>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-sm font-bold text-amber-300 tabular-nums">{formatCurrency(totals.profit)}</td>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-sm font-bold text-amber-300 tabular-nums">{totals.marginPct}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
