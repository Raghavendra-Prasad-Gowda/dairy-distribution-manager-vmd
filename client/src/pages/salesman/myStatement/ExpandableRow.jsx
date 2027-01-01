import React from 'react';
import { parseLocalDate, formatCurrency } from '../../../utils/dateUtils';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { BreakdownPanel } from './BreakdownPanel';

// ─── Desktop-only expandable table row ────────────────────────────────────────
export 
function ExpandableRow({ row, open, onToggle }) {
  const isOwing  = row.closingBalance > 0;
  const isCredit = row.closingBalance < 0;
  return (
    <React.Fragment>
      <tr
        className="hover:bg-slate-50/60 transition-colors cursor-pointer border-b border-slate-100"
        onClick={onToggle}
      >
        <td className="px-4 py-2.5 text-left text-xs text-slate-600 tabular-nums whitespace-nowrap">
          {parseLocalDate(row.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
        </td>
        <td className="px-4 py-2.5 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
          {formatCurrency(row.openingBalance)}
        </td>
        <td className="px-4 py-2.5 text-right text-xs text-blue-600 tabular-nums whitespace-nowrap">
          {formatCurrency(row.stockGiven)}
        </td>
        <td className="px-4 py-2.5 text-right text-xs text-emerald-600 tabular-nums whitespace-nowrap">
          {formatCurrency(row.amountPaid)}
        </td>
        <td className={`px-4 py-2.5 text-right text-xs font-bold tabular-nums whitespace-nowrap ${
          isOwing ? 'text-red-600' : isCredit ? 'text-violet-600' : 'text-emerald-600'
        }`}>
          {formatCurrency(row.closingBalance)}
        </td>
        <td className="px-4 py-2.5 text-right text-slate-400">
          {open
            ? <ChevronDown  size={13} className="ml-auto" />
            : <ChevronRight size={13} className="ml-auto" />}
        </td>
      </tr>

      {open && (row.items?.length > 0 || row.payments?.length > 0 || row.topUps?.length > 0) && (
        <tr>
          <td colSpan={6} className="border-b border-slate-100 bg-slate-50 px-3 py-3">
            <BreakdownPanel row={row} />
          </td>
        </tr>
      )}
    </React.Fragment>
  );
}
