import { PRODUCT_COL_MIN_WIDTH } from '../../../utils/constants';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { fmtPrice } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

export default function ProductRow({
  multiRoute,
  toggle,
  expandKey,
  idx,
  isOpen,
  p,
  singleRoute,
}) {
  return (
    <tr
      onClick={() => multiRoute && toggle(expandKey)}
      className={`group border-b border-slate-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'} ${multiRoute ? 'cursor-pointer hover:bg-emerald-50/40' : ''}`}
    >
      <td
        className={`sticky left-0 z-[1] ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} ${multiRoute ? 'group-hover:bg-emerald-50' : ''} px-4 py-2.5 pl-5 border-r border-slate-100`}
        style={{ minWidth: PRODUCT_COL_MIN_WIDTH }}
      >
        <div className="flex items-center gap-1.5">
          {multiRoute
            ? (isOpen
                ? <ChevronDown  size={13} className="text-emerald-500 flex-shrink-0" />
                : <ChevronRight size={13} className="text-emerald-500 flex-shrink-0" />)
            : <span className="w-[13px] flex-shrink-0" />}
          <span className="text-sm font-medium text-slate-800">{p.productName}</span>
        </div>
      </td>
      <td className="px-3 py-2.5">
        {multiRoute
          ? <span className="text-[11px] text-slate-400">{p.routes.length} routes</span>
          : singleRoute
            ? <span className="inline-block bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full">{singleRoute}</span>
            : <span className="text-slate-300 text-xs">—</span>}
      </td>
      <td className="px-3 py-2.5 text-center font-bold text-slate-700 tabular-nums">
        {p.totalCrates ?? <span className="text-slate-300">—</span>}
      </td>
      <td className="px-3 py-2.5 text-center font-bold text-slate-700 tabular-nums">{p.totalQty}</td>
      <td className="px-3 py-2.5 text-center font-bold text-slate-700 tabular-nums">
        {p.totalLiters != null
          ? (Number.isInteger(p.totalLiters) ? p.totalLiters : p.totalLiters.toFixed(2))
          : <span className="text-slate-300">—</span>}
      </td>
      <td className="px-3 py-2.5 text-center font-bold text-slate-700 tabular-nums">
        {p.totalKgs != null
          ? (Number.isInteger(p.totalKgs) ? p.totalKgs : p.totalKgs.toFixed(2))
          : <span className="text-slate-300">—</span>}
      </td>
      <td className="px-3 py-2.5 text-center text-slate-500 tabular-nums">{fmtPrice(p.unitPrice)}</td>
      <td className="px-3 py-2.5 text-center font-bold text-emerald-700 tabular-nums">{formatCurrency(p.totalValue)}</td>
    </tr>
  );
}
