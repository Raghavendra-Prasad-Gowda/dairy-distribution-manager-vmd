import { getIndiaDate } from '../../../../utils/dateUtils';

export default function EffectiveFrom({
  bulkUpdateForm,
  setBulkUpdateForm,
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
        Prices From
      </label>
      <input
        type="date"
        value={bulkUpdateForm.effectiveFrom}
        onChange={e => setBulkUpdateForm(f => ({ ...f, effectiveFrom: e.target.value }))}
        min={getIndiaDate()}
        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
      />
      <p className="text-[10px] text-slate-400 mt-1">
        Pick today to make it the current price, or a future date to schedule the change.
      </p>
    </div>
  );
}
