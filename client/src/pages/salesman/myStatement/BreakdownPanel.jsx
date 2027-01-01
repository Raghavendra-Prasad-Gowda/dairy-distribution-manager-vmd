import { useMemo } from 'react';
import { Wallet, BadgeCheck } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import StockReceivedSection from './StockReceivedSection';

// ─── Shared breakdown panel (mobile cards + desktop expanded rows) ─────────────
export 
function BreakdownPanel({ row }) {
  // Group stock-received items by brand so each brand gets its own header
  // (mirrors the admin Daily Dispatch Summary layout).
  const brandGroups = useMemo(() => {
    const map = new Map();
    for (const item of row.items ?? []) {
      if (!map.has(item.brandName)) map.set(item.brandName, []);
      map.get(item.brandName).push(item);
    }
    return Array.from(map.entries()).map(([brandName, items]) => ({
      brandName,
      items,
      crates: items.reduce((s, i) => s + i.crates, 0),
      litres: items.reduce((s, i) => s + i.litres, 0),
      amount: items.reduce((s, i) => s + i.totalAmount, 0),
    }));
  }, [row.items]);

  // Day-level totals across all brands — shown as one line above Payments Made
  const rowTotals = useMemo(() => ({
    crates: (row.items ?? []).reduce((s, i) => s + i.crates, 0),
    litres: (row.items ?? []).reduce((s, i) => s + i.litres, 0),
  }), [row.items]);

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm border border-slate-200 divide-y divide-slate-100">

      {<StockReceivedSection row={row} brandGroups={brandGroups} rowTotals={rowTotals} />}

      {row.topUps?.length > 0 && (
        <div>
          <div className="flex items-center justify-between px-4 py-2.5 bg-amber-600">
            <div className="flex items-center gap-2">
              <Wallet size={13} className="text-amber-200 flex-shrink-0" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">Old Balance Added</span>
            </div>
            <span className="text-sm font-bold text-white tabular-nums">
              {formatCurrency(row.topUps.reduce((s, t) => s + t.amount, 0))}
            </span>
          </div>
          <div className="bg-white divide-y divide-slate-50">
            {row.topUps.map((t, i) => (
              <div key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800 leading-tight">
                    Added by {t.createdBy ?? 'admin'}
                  </p>
                  {t.notes && (
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5 truncate">{t.notes}</p>
                  )}
                </div>
                <span className="text-xs font-bold text-amber-700 tabular-nums whitespace-nowrap flex-shrink-0">
                  {formatCurrency(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {row.payments?.length > 0 && (
        <div>
          <div className="flex items-center justify-between px-4 py-2.5 bg-emerald-600">
            <div className="flex items-center gap-2">
              <BadgeCheck size={13} className="text-emerald-200 flex-shrink-0" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">Payments Made</span>
            </div>
            <span className="text-sm font-bold text-white tabular-nums">
              {formatCurrency(row.payments.reduce((s, p) => s + p.amount, 0))}
            </span>
          </div>
          <div className="bg-white divide-y divide-slate-50">
            {row.payments.map((p, i) => (
              <div key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 uppercase tracking-wide flex-shrink-0">
                  {p.mode || 'Cash'}
                </span>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {formatCurrency(p.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
