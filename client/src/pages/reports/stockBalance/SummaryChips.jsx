import { formatCurrency } from '../../../utils/dateUtils';
import { ChevronRight } from 'lucide-react';
import { formatQty } from '../../../utils/format';

export default function SummaryChips({
  grandTotals,
  shortProducts,
  setLeftoverOpen,
  shortValue,
  showEmptyProducts,
  visibleProducts,
  products,
  setShowEmptyProducts,
}) {
  return (
    <div className="flex gap-2 px-4 pt-3 pb-2 flex-wrap flex-shrink-0">
      <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1.5">
        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wide">Supply</span>
        <span className="text-sm font-extrabold text-blue-700 tabular-nums">{grandTotals.received || '—'}</span>
      </div>
      <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
        <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wide">Dispatched</span>
        <span className="text-sm font-extrabold text-amber-700 tabular-nums">{grandTotals.dispatched}</span>
      </div>
      <div className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 border ${
        grandTotals.remaining >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
      }`}>
        <span className={`text-[10px] font-bold uppercase tracking-wide ${grandTotals.remaining >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>Shortage</span>
        <span className={`text-sm font-extrabold tabular-nums ${grandTotals.remaining >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{grandTotals.remaining}</span>
      </div>
      <div className="flex items-center gap-1.5 bg-violet-50 border border-violet-200 rounded-lg px-3 py-1.5">
        <span className="text-[10px] font-bold text-violet-500 uppercase tracking-wide">Crates Received</span>
        <span className="text-sm font-extrabold text-violet-700 tabular-nums">{grandTotals.cratesReceived ? formatQty(grandTotals.cratesReceived) : '—'}</span>
      </div>
      <div className="flex items-center gap-1.5 bg-violet-50 border border-violet-200 rounded-lg px-3 py-1.5">
        <span className="text-[10px] font-bold text-violet-500 uppercase tracking-wide">Crates Dispatched</span>
        <span className="text-sm font-extrabold text-violet-700 tabular-nums">{grandTotals.cratesDispatched ? formatQty(grandTotals.cratesDispatched) : '—'}</span>
      </div>
      {shortProducts.length > 0 && (
        <button
          type="button"
          onClick={() => setLeftoverOpen(true)}
          aria-haspopup="dialog"
          className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition whitespace-nowrap bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
        >
          {`${shortProducts.length} not fully dispatched · ${formatCurrency(shortValue)}`}
          <ChevronRight size={13} className="text-amber-500" />
        </button>
      )}
      {(showEmptyProducts || visibleProducts.length < products.length) && (
        <button
          type="button"
          onClick={() => setShowEmptyProducts(v => !v)}
          className={`ml-auto text-xs font-semibold px-2.5 py-1 rounded-lg border transition whitespace-nowrap ${
            showEmptyProducts
              ? 'bg-slate-100 text-slate-600 border-slate-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {showEmptyProducts ? 'All products' : 'Entered only'}
        </button>
      )}
    </div>
  );
}
