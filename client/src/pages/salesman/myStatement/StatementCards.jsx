import React from 'react';
import { parseLocalDate, formatCurrency } from '../../../utils/dateUtils';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { BreakdownPanel } from './BreakdownPanel';

export default function StatementCards({
  rows,
  toggleRow,
  expandedRows,
  totalGiven,
  totalCollected,
  isOwing,
  isCredit,
  closingBalance,
}) {
  return (
    <div className="md:hidden bg-white border-2 border-slate-300 rounded-2xl shadow-sm overflow-hidden divide-y divide-slate-100">
      {rows.map((row, i) => {
        const rowOwing  = row.closingBalance > 0;
        const rowCredit = row.closingBalance < 0;
        const hasDetail = row.items?.length > 0 || row.payments?.length > 0 || row.topUps?.length > 0;
        return (
          <React.Fragment key={i}>
            <button
              onClick={() => hasDetail && toggleRow(i)}
              className={`w-full px-4 py-4 flex items-center gap-3 text-left ${
                hasDetail ? 'active:bg-slate-50' : 'cursor-default'
              }`}
            >
              {/* Date pill */}
              <div className="w-12 flex-shrink-0 bg-slate-100 rounded-xl py-2 text-center">
                <p className="text-base font-extrabold text-slate-800 leading-none tabular-nums">
                  {parseLocalDate(row.date).toLocaleDateString('en-IN', { day: '2-digit' })}
                </p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide mt-0.5">
                  {parseLocalDate(row.date).toLocaleDateString('en-IN', { month: 'short' })}
                </p>
              </div>

              {/* Billed + Paid */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-semibold text-blue-600 tabular-nums">
                    Bill: {formatCurrency(row.stockGiven)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                    Paid: {formatCurrency(row.amountPaid)}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                  Opening: {formatCurrency(row.openingBalance)}
                </p>
              </div>

              {/* Balance + chevron */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className={`text-sm font-bold tabular-nums ${
                  rowOwing ? 'text-red-600' : rowCredit ? 'text-violet-600' : 'text-emerald-600'
                }`}>
                  {formatCurrency(row.closingBalance)}
                </span>
                {hasDetail && (
                  expandedRows.has(i)
                    ? <ChevronDown  size={12} className="text-slate-400" />
                    : <ChevronRight size={12} className="text-slate-400" />
                )}
              </div>
            </button>

            {expandedRows.has(i) && hasDetail && (
              <div className="px-3 pb-3 bg-slate-50">
                <BreakdownPanel row={row} />
              </div>
            )}
          </React.Fragment>
        );
      })}

      {/* Mobile totals footer */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-slate-700">
        <div className="flex items-center gap-5">
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Billed</p>
            <p className="text-sm font-bold text-blue-300 tabular-nums">{formatCurrency(totalGiven)}</p>
          </div>
          <div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Paid</p>
            <p className="text-sm font-bold text-emerald-300 tabular-nums">{formatCurrency(totalCollected)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Balance</p>
          <p className={`text-base font-bold tabular-nums ${
            isOwing ? 'text-red-300' : isCredit ? 'text-violet-300' : 'text-emerald-300'
          }`}>{formatCurrency(closingBalance)}</p>
        </div>
      </div>
    </div>
  );
}
