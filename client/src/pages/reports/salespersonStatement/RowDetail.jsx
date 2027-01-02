import { formatCurrency } from '../../../utils/dateUtils';
import { TopUpsBlock, PaymentsBlock } from '../../../components/statement/blocks';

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

export function RowDetail({ row, showTopUp }) {
  return (
    <tr>
      <td colSpan={showTopUp ? 7 : 6} className="px-4 py-3 bg-emerald-50/50 border-b border-slate-100">
        <div className="space-y-3">
          <ItemsBlock items={row.items} />
          <TopUpsBlock topUps={row.topUps} />
          <PaymentsBlock title="Collections" payments={row.payments} />
        </div>
      </td>
    </tr>
  );
}
