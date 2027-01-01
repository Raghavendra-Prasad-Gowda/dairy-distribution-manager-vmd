import { TumblerSpinner } from '../../../../components/ui/BrandedLoader';
import { Unlock } from 'lucide-react';

export default function ExceptionActions({
  onClose,
  onSave,
  savingExceptions,
  exceptionForm,
}) {
  return (
    <div className="dialog-actions flex gap-3 pt-1 border-t border-slate-100">
      <button
        type="button"
        onClick={onClose}
        className="flex-1 px-4 py-2.5 text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
      >
        Cancel
      </button>
      <button
        onClick={onSave}
        disabled={
          savingExceptions ||
          exceptionForm.selectedProducts.size === 0 ||
          exceptionForm.selectedSalesmen.size === 0
        }
        className="flex-1 px-4 py-2.5 text-sm font-semibold bg-violet-700 hover:bg-violet-800 disabled:bg-violet-300 text-white rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
      >
        {savingExceptions
          ? <TumblerSpinner size={14} />
          : <Unlock size={14} />
        }
        {savingExceptions
          ? 'Applying…'
          : `${exceptionForm.action === 'enable' ? 'Enable' : 'Disable'} (${exceptionForm.selectedProducts.size}P × ${exceptionForm.selectedSalesmen.size}S)`
        }
      </button>
    </div>
  );
}
