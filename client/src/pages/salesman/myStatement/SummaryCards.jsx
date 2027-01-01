import { formatCurrency } from '../../../utils/dateUtils';

export default function SummaryCards({
  rows,
  totalGiven,
  totalCollected,
  isOwing,
  isCredit,
  closingBalance,
}) {
  return (
    rows.length > 0 && (
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-sm p-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Billed</p>
          <p className="text-sm font-bold text-blue-600 tabular-nums leading-tight">
            {formatCurrency(totalGiven)}
          </p>
        </div>
        <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-sm p-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Paid</p>
          <p className="text-sm font-bold text-emerald-600 tabular-nums leading-tight">
            {formatCurrency(totalCollected)}
          </p>
        </div>
        <div className={`rounded-2xl shadow-sm border-2 p-3 text-center ${
          isOwing  ? 'bg-red-50 border-red-200'
          : isCredit ? 'bg-violet-50 border-violet-200'
          : 'bg-emerald-50 border-emerald-200'
        }`}>
          <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">
            {isOwing ? 'Owed' : isCredit ? 'Credit' : 'Settled'}
          </p>
          <p className={`text-sm font-bold tabular-nums leading-tight ${
            isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'
          }`}>
            {formatCurrency(closingBalance)}
          </p>
        </div>
      </div>
    )
  );
}
