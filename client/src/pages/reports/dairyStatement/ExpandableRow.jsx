import React from 'react';
import { parseLocalDate, formatCurrency } from '../../../utils/dateUtils';
import { ChevronDown, ChevronRight, Wallet } from 'lucide-react';
import { ReceiptsDetail } from './ReceiptsDetail';

export function ExpandableRow({ row, open, onToggle, selectedRouteId, showTopUp }) {
  const isOwing  = row.closingBalance > 0;
  const isCredit = row.closingBalance < 0;
  const topUp    = Number(row.topUpAmount ?? 0);
  const visibleReceipts = selectedRouteId
    ? (row.receipts ?? []).filter(r => String(r.routeId) === String(selectedRouteId))
    : row.receipts;
  const hasDetail = visibleReceipts?.length > 0 || row.payments?.length > 0 || row.topUps?.length > 0;
  const billDisplay = selectedRouteId
    ? visibleReceipts.reduce((s, r) => s + r.amount, 0)
    : row.stockValue + (row.depositValue ?? 0);
  return (
    <React.Fragment>
      <tr
        className="hover:bg-slate-50/60 transition-colors cursor-pointer border-b border-slate-100"
        onClick={onToggle}
      >
        <td className="px-4 py-2.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
          {parseLocalDate(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
        </td>
        <td className="px-4 py-2.5 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {formatCurrency(row.openingBalance)}
        </td>
        <td className="px-4 py-2.5 text-right text-xs text-blue-600 tabular-nums whitespace-nowrap">
          {formatCurrency(billDisplay)}
        </td>
        {showTopUp && (
          <td className="px-4 py-2.5 text-right text-xs text-amber-600 tabular-nums whitespace-nowrap">
            {topUp !== 0 ? formatCurrency(topUp) : <span className="text-slate-300">—</span>}
          </td>
        )}
        {!selectedRouteId && (
          <td className="px-4 py-2.5 text-right text-xs text-emerald-600 tabular-nums whitespace-nowrap">
            {formatCurrency(row.amountPaid)}
          </td>
        )}
        {!selectedRouteId && (
          <td className={`px-4 py-2.5 text-right text-xs font-bold tabular-nums whitespace-nowrap ${isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'}`}>
            {formatCurrency(row.closingBalance)}
          </td>
        )}
        <td className="px-4 py-2.5 text-right text-slate-400">
          {open ? <ChevronDown size={13} className="ml-auto" /> : <ChevronRight size={13} className="ml-auto" />}
        </td>
      </tr>
      {open && hasDetail && (
        <tr>
          <td colSpan={selectedRouteId ? 4 : (showTopUp ? 7 : 6)} className="px-4 py-3 bg-blue-50/50 border-b border-slate-100">
            <div className="space-y-3">
              {visibleReceipts?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">Stock Received</p>
                  <ReceiptsDetail receipts={visibleReceipts} />
                </div>
              )}
              {selectedRouteId && visibleReceipts?.length === 0 && row.receipts?.length > 0 && (
                <p className="text-xs text-slate-400 italic">No receipts for this route on this date</p>
              )}
              {row.topUps?.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
                    <Wallet size={12} className="text-amber-600" /> Old Balance Added
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {row.topUps.map((t, i) => (
                      <span key={i} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                        {formatCurrency(t.amount)} by {t.createdBy || 'admin'}
                        {t.notes ? ` — ${t.notes}` : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {row.payments?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">Payments Made</p>
                  <div className="flex gap-2 flex-wrap">
                    {row.payments.map((p, i) => (
                      <span key={i} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                        {formatCurrency(p.amount)} via {p.mode || 'Cash'}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </React.Fragment>
  );
}
