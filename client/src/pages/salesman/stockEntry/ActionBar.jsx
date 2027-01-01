import { Lock, Save } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function ActionBar({
  products,
  isLocked,
  dispatch,
  isPast,
  dayFinalized,
  filledCount,
  totalUnits,
  grandTotal,
  handleSave,
  loading,
  isBusy,
  saving,
  setShowSubmitConfirm,
  submitting,
}) {
  return (
    products.length > 0 && (
      isLocked ? (
        <div
          className="flex-shrink-0 bg-emerald-50 border-t-2 border-emerald-300 px-4 py-4 flex items-center gap-3.5 shadow-[0_-4px_12px_-2px_rgba(16,185,129,0.15)]"
          style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
          <div className="w-11 h-11 rounded-full bg-red-100 ring-2 ring-red-200 flex items-center justify-center flex-shrink-0">
            <Lock size={22} className="text-red-600" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-emerald-900 leading-tight">
              {dispatch?.isAdminUnlocked === false && dispatch?.isSubmitted
                ? 'Submitted & locked'
                : isPast
                ? 'Past date — locked'
                : dayFinalized && !dispatch
                ? 'Day finalized — locked'
                : 'Locked'}
            </p>
            <p className="text-xs text-emerald-700/80 mt-0.5">Contact your admin to make changes</p>
          </div>
        </div>
      ) : (
        <div
          className="flex-shrink-0 bg-white border-t border-slate-200 px-3 py-3 space-y-2"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          {filledCount > 0 && (
            <p className="text-xs text-center text-slate-500 font-medium">
              {filledCount} product{filledCount !== 1 ? 's' : ''} · {totalUnits} units ·{' '}
              <span className="font-bold text-emerald-700">{formatCurrency(grandTotal.value)}</span>
            </p>
          )}
          <div className="flex gap-2.5">
            <button
              onClick={handleSave}
              disabled={loading || isBusy || (filledCount === 0 && !dispatch)}
              className="flex-1 flex items-center justify-center gap-2 h-13 min-h-[52px] rounded-2xl bg-slate-800 text-white font-bold text-sm disabled:bg-slate-300 disabled:text-slate-500 hover:bg-slate-900 active:bg-slate-900 transition shadow-sm"
            >
              {saving ? <TumblerSpinner size={16} /> : <Save size={16} />}
              {filledCount === 0 && dispatch ? 'Clear' : 'Save'}
            </button>
            <button
              onClick={() => setShowSubmitConfirm(true)}
              disabled={loading || isBusy || filledCount === 0}
              className="flex-1 flex items-center justify-center gap-2 h-13 min-h-[52px] rounded-2xl bg-emerald-700 text-white font-bold text-sm disabled:bg-emerald-300 active:bg-emerald-800 transition shadow-sm"
            >
              {submitting ? <TumblerSpinner size={16} /> : <Lock size={16} strokeWidth={2.5} />}
              Finalize &amp; Submit
            </button>
          </div>
        </div>
      )
    )
  );
}
