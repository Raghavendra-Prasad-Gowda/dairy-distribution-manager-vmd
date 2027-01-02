import { Package } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import { formatLitres } from './format';
import { formatQty } from '../../../utils/format';

export default function StockReceivedSection({
  row,
  brandGroups,
  rowTotals,
}) {
  return (
    row.items?.length > 0 && (
      <div>
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <div className="flex items-center gap-2">
            <Package size={13} className="text-blue-200 flex-shrink-0" />
            <span className="text-[10px] font-bold text-white uppercase tracking-widest">Stock Received</span>
          </div>
          <span className="text-sm font-bold text-white tabular-nums">{formatCurrency(row.stockGiven)}</span>
        </div>
        <div className="bg-white divide-y divide-slate-50">
          {brandGroups.map((group, gi) => (
            <div key={gi}>
              <div className="flex items-center justify-between gap-2 px-4 py-1.5 bg-slate-100">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{group.brandName}</span>
                <div className="flex items-center gap-1.5">
                  {group.crates > 0 && (
                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full tabular-nums">
                      {formatQty(group.crates)} crates
                    </span>
                  )}
                  {group.litres > 0 && (
                    <span className="text-[10px] font-semibold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full tabular-nums">
                      {formatLitres(group.litres)}
                    </span>
                  )}
                  {group.amount > 0 && (
                    <span className="text-[10px] font-semibold text-yellow-800 bg-yellow-100 px-2 py-0.5 rounded-full tabular-nums">
                      {formatCurrency(group.amount)}
                    </span>
                  )}
                </div>
              </div>
              {group.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 leading-tight truncate">{item.productName}</p>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                      {item.quantity} × ₹{item.unitPrice}
                    </p>
                    {(item.crates > 0 || item.litres > 0) && (
                      <div className="flex items-center gap-1 mt-1">
                        {item.crates > 0 && (
                          <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full tabular-nums">
                            {formatQty(item.crates)} crates
                          </span>
                        )}
                        {item.litres > 0 && (
                          <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-full tabular-nums">
                            {formatLitres(item.litres)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-bold text-blue-700 tabular-nums whitespace-nowrap flex-shrink-0">
                    {formatCurrency(item.totalAmount)}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
        {(rowTotals.crates > 0 || rowTotals.litres > 0) && (
          <div className="flex items-center justify-end gap-1.5 px-4 py-2 bg-slate-50 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-auto">Total</span>
            {rowTotals.crates > 0 && (
              <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full tabular-nums">
                {formatQty(rowTotals.crates)} crates
              </span>
            )}
            {rowTotals.litres > 0 && (
              <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full tabular-nums">
                {formatLitres(rowTotals.litres)}
              </span>
            )}
          </div>
        )}
      </div>
    )
  );
}
