import { formatCurrency } from '../../../utils/dateUtils';
import { Wallet } from 'lucide-react';
import { ReceiptsDetail } from './ReceiptsDetail';

function detailColumns(routeOnly, showTopUp) {
  if (routeOnly) return 4;
  return showTopUp ? 7 : 6;
}

function ReceiptsBlock({ receipts, allReceipts, routeOnly }) {
  if (receipts?.length > 0) {
    return (
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-1.5">Stock Received</p>
        <ReceiptsDetail receipts={receipts} />
      </div>
    );
  }
  if (routeOnly && receipts?.length === 0 && allReceipts?.length > 0) {
    return <p className="text-xs text-slate-400 italic">No receipts for this route on this date</p>;
  }
  return null;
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
      <p className="text-xs font-semibold text-slate-600 mb-1.5">Payments Made</p>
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

export function RowDetail({ row, receipts, routeOnly, showTopUp }) {
  return (
    <tr>
      <td colSpan={detailColumns(routeOnly, showTopUp)} className="px-4 py-3 bg-blue-50/50 border-b border-slate-100">
        <div className="space-y-3">
          <ReceiptsBlock receipts={receipts} allReceipts={row.receipts} routeOnly={routeOnly} />
          <TopUpsBlock topUps={row.topUps} />
          <PaymentsBlock payments={row.payments} />
        </div>
      </td>
    </tr>
  );
}
