import { PRODUCT_COL_MIN_WIDTH } from '../../../utils/constants';
import { fmtPrice } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

export default function RouteRows({
  isOpen,
  p,
  expandKey,
}) {
  return (
    isOpen && p.routes.map(rt => (
      <tr
        key={`${expandKey}::${rt.routeNumber ?? ''}`}
        className="bg-emerald-50/60 border-b border-emerald-100"
      >
        <td
          className="sticky left-0 z-[1] bg-emerald-50 px-4 py-2 pl-10 text-xs text-slate-500 italic border-r border-emerald-100"
          style={{ minWidth: PRODUCT_COL_MIN_WIDTH }}
        >
          {p.productName}
        </td>
        <td className="px-3 py-2">
          {rt.routeNumber
            ? <span className="inline-block bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full">{rt.routeNumber}</span>
            : <span className="text-slate-300 text-xs">—</span>}
        </td>
        <td className="px-3 py-2 text-center text-xs font-semibold text-slate-600 tabular-nums">
          {rt.crates ?? <span className="text-slate-300">—</span>}
        </td>
        <td className="px-3 py-2 text-center text-xs font-semibold text-slate-600 tabular-nums">{rt.qty}</td>
        <td className="px-3 py-2 text-center text-xs font-semibold text-slate-600 tabular-nums">
          {rt.liters ?? <span className="text-slate-300">—</span>}
        </td>
        <td className="px-3 py-2 text-center text-xs font-semibold text-slate-600 tabular-nums">
          {rt.kgs ?? <span className="text-slate-300">—</span>}
        </td>
        <td className="px-3 py-2 text-center text-xs text-slate-400 tabular-nums">{fmtPrice(p.unitPrice)}</td>
        <td className="px-3 py-2 text-center text-xs font-semibold text-emerald-700 tabular-nums">{formatCurrency(rt.value)}</td>
      </tr>
    ))
  );
}
