import { ReceiptsDetail } from './ReceiptsDetail';
import { TopUpsBlock, PaymentsBlock } from '../../../components/statement/blocks';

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

export function RowDetail({ row, receipts, routeOnly, showTopUp }) {
  return (
    <tr>
      <td colSpan={detailColumns(routeOnly, showTopUp)} className="px-4 py-3 bg-blue-50/50 border-b border-slate-100">
        <div className="space-y-3">
          <ReceiptsBlock receipts={receipts} allReceipts={row.receipts} routeOnly={routeOnly} />
          <TopUpsBlock topUps={row.topUps} />
          <PaymentsBlock title="Payments Made" payments={row.payments} />
        </div>
      </td>
    </tr>
  );
}
