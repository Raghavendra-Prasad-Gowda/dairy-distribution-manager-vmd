import { formatCurrency } from '../../../utils/dateUtils';
import { Wallet } from 'lucide-react';

function ItemsBlock({ items }) {
  if (!(items?.length > 0)) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-slate-600 mb-1.5">Stock Dispatched</p>
      <div className="space-y-1">
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-3 text-xs">
            <span className="font-medium text-slate-700">{item.brandName} {item.productName}</span>
            <span className="text-right text-slate-500">{item.quantity} × ₹{item.unitPrice}</span>
            <span className="text-right font-semibold text-slate-700">{formatCurrency(item.totalAmount)}</span>
          </div>
        ))}
      </div>
    </div>
    
  );
}

function TopUpsBlock({ topUps }) {
  if (!(topUps?.length > 0)) return null;
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
        <Wallet size={12} className="text-amber-600" /> Old Balance Added
      </p>
      <div className="flex gap-2 flex-wrap">
        {topUps.map((t, i) => (
          <span key={i} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
            {formatCurrency(t.amount)} by {t.createdBy || 'admin'}
            {t.notes ? ` — ${t.notes}` : ''}
          </span>
        ))}
      </div>
    </div>
    
  );
}

function PaymentsBlock({ payments }) {
  if (!(payments?.length > 0)) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-slate-600 mb-1.5">Collections</p>
      <div className="flex gap-2 flex-wrap">
        {payments.map((p, i) => (
          <span key={i} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
            {formatCurrency(p.amount)} via {p.mode || 'Cash'}
          </span>
        ))}
      </div>
    </div>
    
  );
}

export function RowDetail({ row, showTopUp }) {
  return (
    <tr>
      <td colSpan={showTopUp ? 7 : 6} className="px-4 py-3 bg-emerald-50/50 border-b border-slate-100">
        <div className="space-y-3">
          <ItemsBlock items={row.items} />
          <TopUpsBlock topUps={row.topUps} />
          <PaymentsBlock payments={row.payments} />
        </div>
      </td>
    </tr>
  );
}
