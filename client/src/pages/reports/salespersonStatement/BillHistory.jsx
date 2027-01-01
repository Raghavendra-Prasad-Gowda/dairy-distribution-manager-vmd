import BrandedLoader, { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import { formatDateShort, formatCurrency } from '../../../utils/dateUtils';
import { Eye, Printer, Share2, Trash2 } from 'lucide-react';

export default function BillHistory({
  bills,
  salespersonName,
  historyLoading,
  previewBillDialog,
  shareBill,
  sharingBillId,
  user,
  setConfirmBill,
}) {
  return (
    <div className="ddm-card overflow-hidden">
      <div className="px-4 py-3 bg-slate-700">
        <h2 className="text-sm font-bold text-white">Bill History</h2>
        <p className="text-xs text-slate-400">
          {bills.length} bill{bills.length !== 1 ? 's' : ''} issued to {salespersonName}
        </p>
      </div>

      {historyLoading ? (
        <BrandedLoader size="sm" hideBrand inlinePadY="py-12" />
      ) : bills.length === 0 ? (
        <p className="px-4 py-10 text-center text-slate-400 text-xs">No bills generated yet</p>
      ) : (
        <div className="overflow-auto max-h-[60vh] table-pin table-pin-compact">
          <table className="min-w-full">
            <thead className="bg-emerald-700 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-white">Bill No.</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-white">M/s</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-white">Period</th>
                <th className="px-4 py-2 text-right text-xs font-semibold text-white">Total</th>
                <th className="px-4 py-2 text-right text-xs font-semibold text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                  <td className="px-4 py-2.5 text-xs font-bold text-slate-700 tabular-nums">#{bill.billNumber}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-700">{bill.partyName}</td>
                  <td className="px-4 py-2.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {formatDateShort(bill.fromDate)} – {formatDateShort(bill.toDate)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-xs font-semibold text-slate-700 tabular-nums">
                    {formatCurrency(bill.totalAmount)}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => previewBillDialog(bill)}
                        className="text-slate-400 hover:text-emerald-600 transition-colors"
                        title={`Preview bill #${bill.billNumber}`}
                        aria-label={`Preview bill #${bill.billNumber}`}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        onClick={() => window.open(`/print/bill?id=${bill.id}`, '_blank')}
                        className="text-slate-400 hover:text-emerald-600 transition-colors"
                        title={`Print bill #${bill.billNumber}`}
                        aria-label={`Print bill #${bill.billNumber}`}
                      >
                        <Printer size={14} />
                      </button>
                      <button
                        onClick={() => shareBill(bill)}
                        disabled={sharingBillId === bill.id}
                        className="text-slate-400 hover:text-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={`Share bill #${bill.billNumber} on WhatsApp`}
                        aria-label={`Share bill #${bill.billNumber} on WhatsApp`}
                      >
                        {sharingBillId === bill.id ? <TumblerSpinner size={14} /> : <Share2 size={14} />}
                      </button>
                      {user?.role !== 'accountant' && (
                      <button
                        onClick={() => setConfirmBill(bill)}
                        className="text-slate-400 hover:text-red-600 transition-colors"
                        title={`Delete bill #${bill.billNumber}`}
                        aria-label={`Delete bill #${bill.billNumber}`}
                      >
                        <Trash2 size={14} />
                      </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
