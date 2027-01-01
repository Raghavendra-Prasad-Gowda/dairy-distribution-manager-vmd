import { getBrandColors } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/dateUtils';

/** Premium brand balance card — matches Dashboard DairyPayableCard style */
export function BrandBalanceCard({ brandName, opening, stockValue, depositValue, paid, closing }) {
  const colors   = getBrandColors(brandName);
  const isOwing  = closing > 0;
  const isCredit = closing < 0;

  const tiles = [
    { label: 'Opening', value: opening,                  cls: 'text-slate-600'  },
    { label: 'Stock',   value: stockValue + depositValue, cls: 'text-blue-600'   },
    { label: 'Paid',    value: paid,                      cls: 'text-emerald-600' },
  ];

  return (
    <div className="ddm-card overflow-hidden">
      {/* Brand header */}
      <div className={`px-4 py-3 flex items-center justify-between ${colors.bg} border-b ${colors.border}`}>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${colors.dot}`} />
          <span className={`font-bold text-sm ${colors.text}`}>{brandName}</span>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
          isOwing ? 'bg-red-100 text-red-700' : isCredit ? 'bg-violet-100 text-violet-700' : 'bg-emerald-100 text-emerald-700'
        }`}>
          {isOwing ? 'Outstanding' : isCredit ? 'Credit' : 'Cleared'}
        </span>
      </div>

      {/* Large balance */}
      <div className="flex flex-col items-center justify-center py-4 px-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
          {isOwing ? 'You Owe' : isCredit ? "You're in Credit" : 'Settled'}
        </p>
        <p className={`text-2xl font-bold tabular-nums leading-none ${
          isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'
        }`}>
          {formatCurrency(Math.abs(closing))}
        </p>
      </div>

      {/* Breakdown tiles */}
      <div className={`grid border-t border-slate-100 bg-slate-50/60`} style={{ gridTemplateColumns: `repeat(${tiles.length}, 1fr)` }}>
        {tiles.map(({ label, value, cls }, i) => (
          <div key={label} className={`py-2.5 text-center ${i < tiles.length - 1 ? 'border-r border-slate-200' : ''}`}>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold mb-0.5">{label}</p>
            <p className={`text-xs font-bold tabular-nums ${cls}`}>{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
