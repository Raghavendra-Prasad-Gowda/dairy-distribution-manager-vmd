import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';

export default function BalanceCard({
  isOwing,
  isCredit,
  balance,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border-2 border-slate-300 overflow-hidden">

      {/* Status badge row */}
      <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-blue-50 border-b-2 border-emerald-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-emerald-600" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-600">Current Balance</span>
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${
          isOwing ? 'bg-red-100 text-red-700' : isCredit ? 'bg-violet-100 text-violet-700' : 'bg-emerald-100 text-emerald-700'
        }`}>
          {isOwing ? 'Outstanding' : isCredit ? 'Credit' : 'Settled'}
        </span>
      </div>

      {/* Large balance number */}
      <div className="px-4 py-5 text-center border-b-2 border-slate-200">
        <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">
          {isOwing ? 'You Owe' : isCredit ? "You're in Credit" : 'Settled'}
        </p>
        <p className={`text-4xl font-extrabold tabular-nums leading-none ${
          isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'
        }`}>
          {formatCurrency(Math.abs(balance?.closingBalance ?? 0))}
        </p>
      </div>

      {/* 4 breakdown metrics — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-0.5 bg-slate-200">
        {[
          { label: 'Opening',   value: balance?.openingBalance ?? 0, color: 'text-slate-600' },
          { label: 'Bill Today', value: balance?.stockGiven     ?? 0, color: 'text-blue-600' },
          { label: 'Paid',       value: balance?.amountPaid     ?? 0, color: 'text-emerald-600' },
          { label: 'Balance',    value: balance?.closingBalance  ?? 0,
            color: isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white p-3 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold mb-1">{label}</p>
            <p className={`text-sm font-extrabold tabular-nums ${color}`}>{formatCurrency(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
