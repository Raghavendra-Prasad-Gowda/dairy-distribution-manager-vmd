import { numberToWords } from '../../utils/numberToWords';
import { CreditCard } from 'lucide-react';
import { formatCurrency } from '../../utils/dateUtils';

export default function AmountField({
  form,
  handleChange,
  paymentState,
  enteredAmount,
  outstanding,
  hasBalance,
  hasTodaysBill,
  setForm,
  todaysBillAmount,
  closingBalance,
}) {
  return (
    <div>
      <label className="ddm-section-label block mb-1.5">Amount (₹)</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
        <input
          type="number"
          name="amount"
          value={form.amount}
          onChange={handleChange}
          placeholder="0.00"
          step="0.01"
          min="0.01"
          required
          className={`w-full pl-8 pr-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 bg-white tabular-nums ${paymentState === 'normal' ? 'border-slate-200 focus:ring-emerald-400' : 'border-amber-300 focus:ring-amber-400'}`}
        />
      </div>

      {/* Amount in words */}
      {enteredAmount > 0 && (
        <p className="mt-1.5 text-[11px] text-slate-800 font-bold italic leading-snug">
          {numberToWords(enteredAmount)}
        </p>
      )}

      {/* Excess payment notice — paying more than owed creates a credit */}
      {paymentState !== 'normal' && (
        <p className="mt-1.5 text-xs font-semibold text-violet-700 flex items-center gap-1.5 bg-violet-50 border border-violet-200 rounded-lg px-2.5 py-1.5">
          <CreditCard size={12} className="flex-shrink-0" />
          {paymentState === 'overpay'
            ? `This pays ${formatCurrency(enteredAmount - outstanding)} more than the ${formatCurrency(outstanding)} owed — the extra creates a credit that reduces future bills.`
            : `This creates a credit of ${formatCurrency(enteredAmount)} that will reduce future bills.`}
        </p>
      )}

      {/* Quick-fill buttons — Today's Bill gets its own full-width row since
          its label is much longer than 50%/75%/Full; sharing one row with
          them (all at flex-1) squeezed every label, this one worst of all. */}
      {(hasBalance || hasTodaysBill) && (
        <div className="mt-2 space-y-2">
          {hasTodaysBill && (
            <button type="button" onClick={() => setForm(f => ({ ...f, amount: todaysBillAmount.toFixed(2) }))}
              className="w-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-lg py-2 transition">
              Today&apos;s Bill ({formatCurrency(todaysBillAmount)})
            </button>
          )}
          {hasBalance && (
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm(f => ({ ...f, amount: (closingBalance * 0.5).toFixed(2) }))}
                className="flex-1 text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg py-2 transition">
                50%
              </button>
              <button type="button" onClick={() => setForm(f => ({ ...f, amount: (closingBalance * 0.75).toFixed(2) }))}
                className="flex-1 text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg py-2 transition">
                75%
              </button>
              <button type="button" onClick={() => setForm(f => ({ ...f, amount: closingBalance.toFixed(2) }))}
                className="flex-1 text-xs font-semibold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 rounded-lg py-2 transition whitespace-nowrap">
                Full {formatCurrency(closingBalance)}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
