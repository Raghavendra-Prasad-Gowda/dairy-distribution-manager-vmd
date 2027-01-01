import { getIndiaDate } from '../../../utils/dateUtils';

export default function PricingFields({
  form,
  setForm,
}) {
  return (
    <>
    {/* Divider: Pricing */}
    <div className="flex items-center gap-2 pt-1">
      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest whitespace-nowrap">Pricing</span>
      <div className="flex-1 h-px bg-emerald-100" />
    </div>

    {/* Cost + Selling price */}
    <div className="grid grid-cols-2 gap-3">
      {[
        { key: 'costPrice',    label: 'Cost Price',    hint: 'What you pay' },
        { key: 'sellingPrice', label: 'Selling Price', hint: 'What you charge' },
      ].map(({ key, label, hint }) => (
        <div key={key} className="bg-slate-50 rounded-xl border border-slate-200 p-3">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
          <p className="text-[10px] text-slate-400 mb-2">{hint}</p>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">₹</span>
            <input
              type="number" step="0.0001" min="0"
              value={form[key]}
              onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
              placeholder="0.00"
              className="w-full pl-7 pr-2 py-2 border border-slate-200 rounded-lg text-sm font-bold text-right tabular-nums bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
        </div>
      ))}
    </div>

    {/* Price effective date (applies to both cost and selling price) */}
    <div className="bg-amber-50 rounded-xl border border-amber-200 p-3">
      <p className="text-[10px] font-bold text-amber-700 uppercase tracking-widest mb-0.5">Price Change Effective From</p>
      <p className="text-[10px] text-amber-600 mb-2">Applies to both cost and selling price · today or future</p>
      <input
        type="date"
        value={form.effectiveFrom}
        onChange={e => setForm(f => ({ ...f, effectiveFrom: e.target.value }))}
        min={getIndiaDate()}
        className="w-full px-3 py-2 border border-amber-200 rounded-lg text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
      {form.effectiveFrom && form.effectiveFrom > getIndiaDate() && (
        <p className="text-[10px] text-amber-700 font-semibold mt-1.5">
          Scheduled — kicks in on {new Date(form.effectiveFrom + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}. Stock receipts before then keep the current price.
        </p>
      )}
    </div>
    </>
  );
}
