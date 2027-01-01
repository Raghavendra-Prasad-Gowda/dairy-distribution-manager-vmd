import { toneFor, groupByBrand } from './shared';
import { formatCurrency } from '../../../utils/dateUtils';
import { Fragment } from 'react';

/** Product-level breakdown for one salesman. */
export function SalespersonPanel({ sp }) {
  if (!sp) return null;

  if (sp.products.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 px-5 py-10 text-center text-slate-400 text-sm">
        No stock was dispatched to {sp.name} in this period.
      </div>
    );
  }

  const tone = toneFor(sp.profit);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white">{sp.name}</h2>
          <p className="text-xs text-slate-400">
            {sp.products.length} product{sp.products.length !== 1 ? 's' : ''} · margin {sp.marginPct}%
          </p>
        </div>
        <span className={`text-sm font-bold tabular-nums px-3 py-1 rounded-lg bg-white ${tone.text}`}>
          {formatCurrency(sp.profit)}
        </span>
      </div>
      <div className="table-scroll table-pin table-pin-compact">
        <table className="w-full text-sm" style={{ minWidth: 620 }}>
          <thead>
            <tr>
              {['Product', 'Cost Price', 'Selling Price', 'Qty', 'Total', 'Profit/Loss'].map(h => (
                <th key={h} className="bg-emerald-700 px-3 py-2.5 text-center text-xs font-bold text-white uppercase tracking-wider whitespace-nowrap">
                  {h}
                  {h === 'Total' && <span className="block text-[9px] font-normal normal-case text-emerald-200 tracking-normal">(Qty × Selling Price)</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groupByBrand(sp.products).map(([brandName, items]) => {
              const brandProfit = items.reduce((s, p) => s + p.profit, 0);
              const brandTone   = toneFor(brandProfit);
              return (
                <Fragment key={brandName}>
                  <tr className="bg-slate-100 border-l-4 border-emerald-500">
                    <td colSpan={6} className="px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="sticky left-3 text-xs font-bold text-slate-600 uppercase tracking-widest">{brandName}</span>
                        <span className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-full border ${brandTone.bg} ${brandTone.text}`}>
                          {formatCurrency(brandProfit)}
                        </span>
                      </div>
                    </td>
                  </tr>
                  {items.map(p => {
                    const pTone = toneFor(p.profit);
                    return (
                      <tr key={p.productId} className={`border-b border-slate-100 ${p.profit < 0 ? 'bg-red-50/40' : ''}`}>
                        <td className="px-3 py-2.5 text-center">
                          <span className="text-xs font-semibold text-slate-800">{p.productName}</span>
                        </td>
                        <td className="px-3 py-2.5 text-center text-xs tabular-nums text-slate-600">{formatCurrency(p.avgCostPrice)}</td>
                        <td className="px-3 py-2.5 text-center text-xs tabular-nums text-slate-600">{formatCurrency(p.avgBilledPrice)}</td>
                        <td className="px-3 py-2.5 text-center text-xs tabular-nums text-slate-600">{p.quantity}</td>
                        <td className="px-3 py-2.5 text-center text-xs tabular-nums text-slate-600">{formatCurrency(p.revenue)}</td>
                        <td className={`px-3 py-2.5 text-center text-xs tabular-nums font-bold ${pTone.text}`}>{formatCurrency(p.profit)}</td>
                      </tr>
                    );
                  })}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="bg-emerald-800 px-3 py-2.5 text-center text-xs font-bold text-white"><span className="sticky left-3 inline-block">TOTAL</span></td>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-xs font-bold text-white tabular-nums">{formatCurrency(sp.revenue)}</td>
              <td className="bg-emerald-800 px-3 py-2.5 text-center text-sm font-bold text-amber-300 tabular-nums">{formatCurrency(sp.profit)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
