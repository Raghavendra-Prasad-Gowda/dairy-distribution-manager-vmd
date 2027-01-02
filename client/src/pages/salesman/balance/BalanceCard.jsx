import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';

const TONES = {
  owing:   { pill: 'bg-red-100 text-red-700',         badge: 'Outstanding', heading: 'You Owe',          text: 'text-red-600' },
  credit:  { pill: 'bg-violet-100 text-violet-700',   badge: 'Credit',      heading: "You're in Credit", text: 'text-violet-600' },
  settled: { pill: 'bg-emerald-100 text-emerald-700', badge: 'Settled',     heading: 'Settled',          text: 'text-emerald-600' },
};

function toneOf(isOwing, isCredit) {
  if (isOwing) return TONES.owing;
  return isCredit ? TONES.credit : TONES.settled;
}

function metricsOf(balance, closingColour) {
  const { openingBalance = 0, stockGiven = 0, amountPaid = 0, closingBalance = 0 } = balance ?? {};
  return [
    { label: 'Opening',    value: openingBalance ?? 0, color: 'text-slate-600' },
    { label: 'Bill Today', value: stockGiven ?? 0,     color: 'text-blue-600' },
    { label: 'Paid',       value: amountPaid ?? 0,     color: 'text-emerald-600' },
    { label: 'Balance',    value: closingBalance ?? 0, color: closingColour },
  ];
}

export default function BalanceCard({
  isOwing,
  isCredit,
  balance,
}) {
  const tone = toneOf(isOwing, isCredit);
  return (
    <div className="bg-white rounded-2xl shadow-sm border-2 border-slate-300 overflow-hidden">

      {/* Status badge row */}
      <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-blue-50 border-b-2 border-emerald-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-emerald-600" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-600">Current Balance</span>
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${tone.pill}`}>{tone.badge}</span>
      </div>

      {/* Large balance number */}
      <div className="px-4 py-5 text-center border-b-2 border-slate-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">
          {tone.heading}
        </p>
        <p className={`text-4xl font-extrabold tabular-nums leading-none ${tone.text}`}>
          {formatCurrency(Math.abs(balance?.closingBalance ?? 0))}
        </p>
      </div>

      {/* 4 breakdown metrics — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-0.5 bg-slate-200">
        {metricsOf(balance, tone.text).map(({ label, value, color }) => (
          <div key={label} className="bg-white p-3 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold mb-1">{label}</p>
            <p className={`text-sm font-extrabold tabular-nums ${color}`}>{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
