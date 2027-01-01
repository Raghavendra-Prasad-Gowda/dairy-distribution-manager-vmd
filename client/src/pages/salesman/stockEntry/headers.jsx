import { ChevronRight, ChevronDown } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import { formatLitres, formatKg } from './format';

// ─── Sub-components ───────────────────────────────────────────────────────────
export 
function BrandHeader({ brand, collapsed, totalValue, totalCrates, crateLabel, totalUnits, totalLitres, totalKg, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 bg-emerald-800 active:bg-emerald-700 px-4 py-4 text-left select-none transition-colors"
    >
      {collapsed
        ? <ChevronRight size={16} className="text-emerald-300 flex-shrink-0" />
        : <ChevronDown  size={16} className="text-emerald-300 flex-shrink-0" />
      }
      <span className="flex-1 text-base font-extrabold text-white uppercase tracking-wide leading-tight">
        {brand.brandName}
      </span>
      <div className="text-right flex-shrink-0">
        {totalValue > 0 && (
          <p className="text-sm font-bold text-amber-300 tabular-nums leading-tight">
            {formatCurrency(totalValue)}
          </p>
        )}
        {collapsed && totalLitres > 0 && (
          <p className="text-[11px] font-bold text-blue-300 tabular-nums leading-tight">
            {formatLitres(totalLitres)}
          </p>
        )}
        {collapsed && totalKg > 0 && (
          <p className="text-[11px] font-bold text-blue-300 tabular-nums leading-tight">
            {formatKg(totalKg)}
          </p>
        )}
        {(totalCrates > 0 || totalUnits > 0) && (
          <p className="text-[11px] tabular-nums leading-tight">
            {totalCrates > 0 && (
              <span className="font-bold text-emerald-300">
                {Number.isInteger(totalCrates) ? totalCrates : totalCrates.toFixed(2)} {crateLabel}{totalCrates !== 1 ? 's' : ''}
              </span>
            )}
            {totalCrates > 0 && totalUnits > 0 && <span className="text-emerald-300"> · </span>}
            {totalUnits > 0 && <span className="text-emerald-300">{totalUnits} units</span>}
          </p>
        )}
      </div>
    </button>
  );
}

export function CategoryHeader({ name, collapsed, totalUnits, totalAmount, totalCrates = 0, crateLabel = 'Crate', onClick }) {
  const cratesLabel = totalCrates > 0
    ? `${Number.isInteger(totalCrates) ? totalCrates : totalCrates.toFixed(2)} ${crateLabel}${totalCrates !== 1 ? 's' : ''}`
    : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-2 bg-slate-50 active:bg-slate-100 border-l-4 border-emerald-400 px-4 py-3 text-left select-none transition-colors"
    >
      {collapsed
        ? <ChevronRight size={13} className="text-slate-400 flex-shrink-0" />
        : <ChevronDown  size={13} className="text-slate-400 flex-shrink-0" />
      }
      <span className="flex-1 text-xs font-bold uppercase tracking-wider text-slate-600 leading-tight">
        {name}
      </span>
      {cratesLabel && (
        <span className="text-[11px] font-semibold text-amber-700 tabular-nums bg-amber-50 px-2 py-0.5 rounded-full whitespace-nowrap">
          {cratesLabel}
        </span>
      )}
      {totalUnits > 0 && (
        <span className="text-[11px] font-semibold text-emerald-700 tabular-nums bg-emerald-50 px-2 py-0.5 rounded-full whitespace-nowrap">
          {totalUnits} units
        </span>
      )}
      {totalAmount > 0 && (
        <span className="text-[11px] font-bold text-amber-700 tabular-nums whitespace-nowrap">
          {formatCurrency(totalAmount)}
        </span>
      )}
    </button>
  );
}
