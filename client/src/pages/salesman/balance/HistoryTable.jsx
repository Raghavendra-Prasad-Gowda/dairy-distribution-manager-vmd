import React from 'react';
import { formatDateShort, formatCurrency } from '../../../utils/dateUtils';
import { Wallet } from 'lucide-react';

export default function HistoryTable({
  displayHistory,
  histTotalBill,
  histTotalPaid,
  histBalOwing,
  histBalCredit,
  histLastBalance,
}) {
  return (
    <div className="hidden md:block table-scroll table-pin table-pin-compact">
      <table className="w-full text-sm">
        <thead className="bg-emerald-700">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Date</th>
            <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Bill</th>
            <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Paid</th>
            <th className="px-4 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">Balance</th>
            <th className="px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-slate-100">
          {displayHistory.map((entry, idx) => {
            const entryOwing  = entry.closingBalance > 0;
            const entryCredit = entry.closingBalance < 0;
            const topUps = entry.topUps ?? [];
            return (
              <React.Fragment key={idx}>
              <tr className="hover:bg-slate-50 transition">
                <td className="px-4 py-3 text-left text-sm font-semibold text-slate-700 whitespace-nowrap">
                  {formatDateShort(entry.balanceDate)}
                </td>
                <td className="px-4 py-3 text-right text-sm text-slate-700 tabular-nums">
                  {formatCurrency(entry.stockGiven)}
                </td>
                <td className="px-4 py-3 text-right text-sm font-semibold text-emerald-600 tabular-nums">
                  {formatCurrency(entry.amountPaid)}
                </td>
                <td className="px-4 py-3 text-right text-sm font-bold tabular-nums">
                  <span className={`${entryOwing ? 'text-red-600' : entryCredit ? 'text-violet-600' : 'text-emerald-600'}`}>
                    {formatCurrency(Math.abs(entry.closingBalance))}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    entryOwing  ? 'bg-red-50 text-red-600'
                    : entryCredit ? 'bg-violet-50 text-violet-700'
                    : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {entryOwing ? 'Owing' : entryCredit ? 'Credit' : 'Paid'}
                  </span>
                </td>
              </tr>
              {topUps.map((t, ti) => (
                <tr key={`${idx}-topup-${ti}`} className="bg-amber-50">
                  <td colSpan={5} className="px-4 py-2">
                    <span className="sticky left-4 inline-flex items-center gap-1.5 text-xs text-amber-800">
                      <Wallet size={12} className="text-amber-600 flex-shrink-0" />
                      <span className="font-bold tabular-nums">
                        Old balance added: {formatCurrency(t.amount)}
                      </span>
                      <span className="text-amber-700">
                        by {t.createdBy ?? 'admin'}{t.notes ? ` · ${t.notes}` : ''}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
              </React.Fragment>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-slate-300">
            <td className="px-4 py-3 bg-slate-700 text-left text-xs font-bold text-white uppercase tracking-wider">
              Totals
            </td>
            <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-blue-300 tabular-nums">
              {formatCurrency(histTotalBill)}
            </td>
            <td className="px-4 py-3 bg-slate-700 text-right text-xs font-bold text-emerald-300 tabular-nums">
              {formatCurrency(histTotalPaid)}
            </td>
            <td className={`px-4 py-3 bg-slate-700 text-right text-xs font-bold tabular-nums ${
              histBalOwing ? 'text-red-300' : histBalCredit ? 'text-violet-300' : 'text-emerald-300'
            }`}>
              {formatCurrency(Math.abs(histLastBalance))}
            </td>
            <td className="px-4 py-3 bg-slate-700 text-center">
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                histBalOwing  ? 'bg-red-900/40 text-red-300'
                : histBalCredit ? 'bg-violet-900/40 text-violet-300'
                : 'bg-emerald-900/40 text-emerald-300'
              }`}>
                {histBalOwing ? 'Owing' : histBalCredit ? 'Credit' : 'Settled'}
              </span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
