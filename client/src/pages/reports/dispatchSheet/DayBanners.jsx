import { Lock, FlagTriangleRight, RotateCcw, AlertCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';

export default function DayBanners({
  isDispatcher,
  isToday,
  dayFinalized,
  finalizeLoading,
  isCurrentData,
  setFinalizeConfirm,
  isAccountant,
  setUnfinalizeConfirm,
  unfinalizeLoading,
  error,
}) {
  return (
    <>
    {/* ── Dispatcher action bar (today only) ── */}
    {isDispatcher && isToday && (
      dayFinalized ? (
        <div className="flex items-center justify-center gap-2 bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 flex-shrink-0">
          <Lock size={13} className="text-emerald-600" />
          <span className="text-sm font-semibold text-emerald-700">Day Finalized — entries are locked</span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 bg-amber-50 border-b border-amber-200 px-4 py-2 flex-shrink-0">
          <p className="text-xs text-amber-700 leading-snug">
            When all salespersons are done for today, finalize the day to lock entries.
          </p>
          <Button
            size="sm"
            variant="soft-danger"
            icon={FlagTriangleRight}
            disabled={finalizeLoading || !isCurrentData}
            onClick={() => setFinalizeConfirm(true)}
          >
            Finalize Day
          </Button>
        </div>
      )
    )}

    {/* ── Admin info bar: shown when dispatcher has finalized the day ── */}
    {!isDispatcher && dayFinalized && isToday && (
      <div className="flex-shrink-0 bg-amber-50 border-b border-amber-200 px-4 py-2.5">
        <div className="flex items-center gap-3">
          {/* Lock icon in amber circle */}
          <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center flex-shrink-0">
            <Lock size={14} className="text-amber-600" />
          </div>

          {/* Status + hint text */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold text-amber-900 leading-tight">Day Finalized by Dispatcher</p>
            <p className="text-[10px] text-amber-700 leading-snug mt-0.5">
              {isAccountant ? 'Only an admin can change today’s entries now' : (
                <>Use <span className="font-semibold">Unlock</span> per salesperson above · or undo to restore dispatcher access</>
              )}
            </p>
          </div>

          {/* Undo button — solid amber, clearly visible */}
          {!isAccountant && (
            <button
              type="button"
              onClick={() => setUnfinalizeConfirm(true)}
              disabled={unfinalizeLoading}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-[11px] font-bold rounded-xl shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <RotateCcw size={11} />
              Undo Finalization
            </button>
          )}
        </div>
      </div>
    )}

    {/* ── Error banner ── */}
    {error && (
      <div className="flex items-center gap-2 bg-red-50 border-b border-red-200 text-red-700 px-4 py-2.5 text-sm flex-shrink-0">
        <AlertCircle size={14} className="flex-shrink-0" /> {error}
      </div>
    )}
    </>
  );
}
