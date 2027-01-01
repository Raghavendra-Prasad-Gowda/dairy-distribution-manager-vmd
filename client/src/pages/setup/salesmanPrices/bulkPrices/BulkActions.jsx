import { TumblerSpinner } from '../../../../components/ui/BrandedLoader';
import { IndianRupee } from 'lucide-react';

export default function BulkActions({
  onClose,
  onSubmit,
  updatingBulkPrices,
  bulkUpdateForm,
}) {
  return (
    <div className="dialog-actions flex gap-3 pt-2">
      <button
        type="button"
        onClick={onClose}
        className="flex-1 px-4 py-2.5 text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
      >
        Cancel
      </button>
      <button
        onClick={onSubmit}
        disabled={updatingBulkPrices || bulkUpdateForm.selectedSalesmen.size === 0 || bulkUpdateForm.productPrices.length === 0}
        className="flex-1 px-4 py-2.5 text-sm font-semibold bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-300 text-white rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
      >
        {updatingBulkPrices ? <TumblerSpinner size={14} /> : <IndianRupee size={14} />}
        {updatingBulkPrices ? 'Updating…' : `Update (${bulkUpdateForm.selectedSalesmen.size} salesmen, ${bulkUpdateForm.productPrices.length} products)`}
      </button>
    </div>
  );
}
