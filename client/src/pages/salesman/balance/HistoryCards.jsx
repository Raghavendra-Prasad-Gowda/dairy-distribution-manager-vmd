import { parseLocalDate, formatCurrency } from '../../../utils/dateUtils';
import { Wallet } from 'lucide-react';

export default function HistoryCards({
  displayHistory,
  histTotalBill,
  histTotalPaid,
  histBalOwing,
  histBalCredit,
  histLastBalance,
}) {
  return (
    <div className="md:hidden divide-y-2 divide-slate-100">
      {displayHistory.map((entry, idx) => {
        const entryOwing  = entry.closingBalance > 0;
        const entryCredit = entry.closingBalance < 0;
        return (
          <div key={idx} className="px-4 py-3.5 flex items-center gap-3">
            {/* Date pill — same style as My Statement */}
            <div className="w-12 flex-shrink-0 bg-slate-100 rounded-xl py-2 text-center">
              <p className="text-base font-extrabold text-slate-800 leading-none tabular-nums">
                {parseLocalDate(entry.balanceDate).toLocaleDateString('en-IN', { day: '2-digit' })}
              </p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide mt-0.5">
                {parseLocalDate(entry.balanceDate).toLocaleDateString('en-IN', { month: 'short' })}
              </p>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  entryOwing  ? 'bg-red-50 text-red-600'
                  : entryCredit ? 'bg-violet-50 text-violet-700'
                  : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {entryOwing ? 'Owing' : entryCredit ? 'Credit' : 'Paid'}
                </span>
              </div>
              {/* 3 metrics */}
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Bill</p>
                  <p className="text-sm font-bold text-slate-700 tabular-nums">
                    {formatCurrency(entry.stockGiven)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Paid</p>
                  <p className="text-sm font-bold text-emerald-600 tabular-nums">
                    {formatCurrency(entry.amountPaid)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Balance</p>
                  <p className={`text-sm font-extrabold tabular-nums ${
                    entryOwing ? 'text-red-600' : entryCredit ? 'text-violet-600' : 'text-emerald-600'
                  }`}>
                    {formatCurrency(Math.abs(entry.closingBalance))}
                  </p>
                </div>
              </div>

              {/* Old dues loaded by an admin — shown so the salesman
                  knows where a jump in balance came from. */}
              {(entry.topUps ?? []).map((t, ti) => (
                <div key={ti} className="mt-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  <Wallet size={12} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-amber-800 tabular-nums">
                      Old balance added: {formatCurrency(t.amount)}
                    </p>
                    <p className="text-[10px] text-amber-700 leading-tight">
                      by {t.createdBy ?? 'admin'}{t.notes ? ` · ${t.notes}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Mobile totals */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-700">
        <div className="flex items-center gap-5">
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase">Bill</p>
            <p className="text-xs font-bold text-blue-300 tabular-nums">{formatCurrency(histTotalBill)}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase">Paid</p>
            <p className="text-xs font-bold text-emerald-300 tabular-nums">{formatCurrency(histTotalPaid)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold text-slate-400 uppercase">Balance</p>
          <p className={`text-sm font-bold tabular-nums ${
            histBalOwing ? 'text-red-300' : histBalCredit ? 'text-violet-300' : 'text-emerald-300'
          }`}>
            {formatCurrency(Math.abs(histLastBalance))}
          </p>
        </div>
      </div>
    </div>
  );
}
