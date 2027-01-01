

export default function ActionSelector({
  setExceptionForm,
  exceptionForm,
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Action</label>
      <div className="flex gap-3">
        {[
          { value: 'enable',  label: '✓ Enable for selected salespeople' },
          { value: 'disable', label: '✗ Remove exception (disable)' },
        ].map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => setExceptionForm(f => ({ ...f, action: value }))}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl border transition ${
              exceptionForm.action === value
                ? value === 'enable'
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-slate-700 border-slate-700 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-slate-400 mt-1.5">
        {exceptionForm.action === 'enable'
          ? 'Selected products will appear for the chosen salespeople only. The global setting stays off for everyone else.'
          : 'Removes the per-salesperson exception — these products go back to globally disabled for the selected salespeople.'}
      </p>
    </div>
  );
}
