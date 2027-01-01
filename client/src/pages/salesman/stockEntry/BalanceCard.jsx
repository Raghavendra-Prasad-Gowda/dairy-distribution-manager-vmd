import { TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import { Fragment } from 'react';

export default function BalanceCard({
  balance,
  isOwing,
  brandTotals,
  grandTotal,
}) {
  return (
    <div className="mx-3 mt-3 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)' }}>
      <div className="px-4 pt-4 pb-3">

        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={14} className="text-blue-200" />
          <p className="text-xs font-bold text-blue-200 uppercase tracking-widest">My Balance</p>
        </div>

        {/* 4 balance metrics — 2-column grid on mobile */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { label: 'Opening',     value: balance?.opening,           color: 'text-white' },
            { label: 'Stock Taken', value: balance?.stockGiven,        color: 'text-blue-200' },
            { label: 'Amount Paid', value: balance?.paid,              color: 'text-emerald-300' },
            { label: isOwing ? 'Balance Due' : 'Settled',
              value: balance && Math.abs(balance.closing),
              color: isOwing ? 'text-red-300' : 'text-emerald-300' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white/10 rounded-xl px-3 py-2.5">
              <p className="text-[10px] text-blue-200 font-medium mb-0.5">{label}</p>
              <p className={`text-base font-bold tabular-nums leading-tight ${color}`}>{balance ? formatCurrency(value) : '—'}</p>
            </div>
          ))}
        </div>

        {/* Per-brand totals */}
        <div className="bg-amber-400 rounded-xl px-3 py-2.5">
          <p className="text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-2">Today's Stock Cost</p>
          {/* Brand boxes — flex-1 so they fill available width in any orientation */}
          <div className="flex items-stretch gap-1 mb-1.5">
            {brandTotals.map((b, idx) => (
              <Fragment key={b.brandId}>
                {idx > 0 && (
                  <span className="flex-shrink-0 text-amber-700 font-bold text-base self-center px-0.5">+</span>
                )}
                <div className="flex-1 min-w-0 bg-amber-300/60 rounded-lg px-3 py-2">
                  <p className="text-xs font-bold text-amber-800 mb-1 truncate">{b.brandName}</p>
                  <p className="text-sm font-bold text-amber-900 tabular-nums">{formatCurrency(b.value)}</p>
                  {b.crates > 0 && (
                    <p className="text-xs font-bold text-amber-800 tabular-nums">
                      {Number.isInteger(b.crates) ? b.crates : b.crates.toFixed(2)} {b.crateLabel}{b.crates !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </Fragment>
            ))}
          </div>
          {/* Total row — full width, same style */}
          {brandTotals.length > 1 && (
            <div className="bg-amber-300/60 rounded-lg px-3 py-2 flex items-center justify-between gap-4">
              <p className="text-[10px] font-bold text-amber-900 uppercase tracking-wide">Total</p>
              <div className="flex items-center gap-3">
                <p className="text-sm font-bold text-amber-900 tabular-nums">{formatCurrency(grandTotal.value)}</p>
                {grandTotal.crates > 0 && (
                  <p className="text-xs font-bold text-amber-800 tabular-nums">
                    ({Number.isInteger(grandTotal.crates) ? grandTotal.crates : grandTotal.crates.toFixed(2)} Crates)
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
