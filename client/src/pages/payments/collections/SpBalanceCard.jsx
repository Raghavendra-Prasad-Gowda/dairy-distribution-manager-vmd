import { getInitials } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

const TONES = {
  owing:   { pill: 'bg-red-100 text-red-700',         badge: 'Outstanding', heading: 'To Collect',     text: 'text-red-600' },
  credit:  { pill: 'bg-violet-100 text-violet-700',   badge: 'Credit',      heading: 'Advance Credit', text: 'text-violet-600' },
  cleared: { pill: 'bg-emerald-100 text-emerald-700', badge: 'Cleared',     heading: 'Settled',        text: 'text-emerald-600' },
};

function toneOf(closing) {
  if (closing > 0) return TONES.owing;
  return closing < 0 ? TONES.credit : TONES.cleared;
}

/** Premium SP balance card */
export function SpBalanceCard({ sp, balance }) {
  const closing = balance?.closingBalance ?? 0;
  const tone = toneOf(closing);
  return (
    <div className="ddm-card overflow-hidden">
      {/* Header band */}
      <div className="px-4 py-3 flex items-center justify-between bg-emerald-700">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {getInitials(sp.name)}
          </div>
          <div>
            <p className="font-bold text-sm text-white leading-tight">{sp.name}</p>
            {sp.route && <p className="text-emerald-300 text-[11px] leading-tight">{sp.route}</p>}
          </div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${tone.pill}`}>{tone.badge}</span>
      </div>

      {/* Large balance */}
      <div className="flex flex-col items-center justify-center py-4 px-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
          {tone.heading}
        </p>
        <p className={`text-2xl font-bold tabular-nums leading-none ${tone.text}`}>
          {formatCurrency(Math.abs(closing))}
        </p>
      </div>

      {/* Breakdown tiles */}
      <div className="grid grid-cols-3 border-t border-slate-100 bg-slate-50/60">
        {[
          { label: 'Opening',    value: balance?.openingBalance ?? 0, cls: 'text-slate-600'   },
          { label: 'Dispatched', value: balance?.stockGiven     ?? 0, cls: 'text-blue-600'    },
          { label: 'Collected',  value: balance?.amountPaid     ?? 0, cls: 'text-emerald-600' },
        ].map(({ label, value, cls }, i) => (
          <div key={label} className={`py-2.5 text-center ${i < 2 ? 'border-r border-slate-200' : ''}`}>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold mb-0.5">{label}</p>
            <p className={`text-xs font-bold tabular-nums ${cls}`}>{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
