import { useState, useEffect } from 'react';
import { CreditCard } from 'lucide-react';
import { TumblerSpinner } from './ui/BrandedLoader';
import { PAYMENT_MODES } from '../utils/constants';
import { getIndiaDate } from '../utils/dateUtils';
import AmountField from './paymentForm/AmountField';

/**
 * Props:
 *   onSubmit(formData)    — called on submit
 *   closingBalance        — used for the 50%/75%/Full quick-fill buttons
 *   todaysBillAmount      — optional; when > 0, adds a "Today's Bill" quick-fill
 *                           button that fills the amount owed from TODAY's
 *                           dispatch specifically (independent of the
 *                           cumulative closingBalance — e.g. SalespersonCollections
 *                           passes the salesperson's stockGiven for today).
 *   loading               — disables submit while saving
 *   prefill               — { amount, paymentDate, paymentMode, reference }
 *                           when set, form resets to those values (used for "edit" flow)
 *   onClearPrefill()      — called after form is reset so parent can clear its prefill state
 *   submitLabel           — override button label (default "Record Payment")
 *   onDateChange(date)    — reports the chosen payment date
 *   maxDate               — latest date the picker offers
 *   blockedMessage        — when set, shown instead of allowing the payment to be recorded
 */
export default function PaymentForm({
  onSubmit,
  closingBalance   = 0,
  todaysBillAmount = 0,
  loading          = false,
  prefill          = null,
  onClearPrefill   = null,
  submitLabel      = 'Record Payment',
  defaultMode      = 'Cash',
  onDateChange     = null,
  maxDate          = undefined,
  blockedMessage   = null,
}) {
  const blankForm = {
    amount:      '',
    paymentDate: getIndiaDate(),
    paymentMode: defaultMode,
    reference:   '',
  };

  const [form, setForm] = useState(blankForm);

  // When parent passes a prefill (e.g. after delete+edit), reinitialise the form.
  // Stays a real Effect (not derived-during-render) because it also calls the
  // parent's onClearPrefill — calling a parent callback during render is unsafe.
  useEffect(() => {
    if (!prefill) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      amount:      String(prefill.amount ?? ''),
      paymentDate: prefill.paymentDate ?? getIndiaDate(),
      paymentMode: prefill.paymentMode ?? defaultMode,
      reference:   prefill.reference   ?? '',
    });
    onClearPrefill?.();
    // onClearPrefill is intentionally excluded: DairyPayments passes it as a
    // fresh inline arrow function every render, so including it would re-run
    // this effect (and reset the form mid-edit) whenever the parent re-renders
    // for any reason while prefill is still set — not just when prefill itself
    // changes. defaultMode is a primitive string, safe either way, included.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill, defaultMode]);

  useEffect(() => { onDateChange?.(form.paymentDate); }, [form.paymentDate, onDateChange]);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (blockedMessage || !form.paymentDate) return;
    const amt = parseFloat(form.amount);
    const result = await onSubmit({ ...form, amount: amt });
    // Keep what was typed when the save failed, so it can be retried.
    if (result?.ok !== false) setForm(blankForm);
  };

  const hasBalance    = closingBalance > 0;
  const hasTodaysBill = todaysBillAmount > 0;
  const enteredAmount = parseFloat(form.amount) || 0;
  const outstanding   = Math.max(0, closingBalance);
  // Paying more than what's owed is allowed — it creates/adds to a credit that
  // carries forward and reduces future bills (see balanceService cascade).
  const isOverBalance = enteredAmount > outstanding;
  const paymentState  = !isOverBalance ? 'normal' : outstanding > 0 ? 'overpay' : 'credit';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Amount */}
      <AmountField
        form={form}
        handleChange={handleChange}
        paymentState={paymentState}
        enteredAmount={enteredAmount}
        outstanding={outstanding}
        hasBalance={hasBalance}
        hasTodaysBill={hasTodaysBill}
        setForm={setForm}
        todaysBillAmount={todaysBillAmount}
        closingBalance={closingBalance}
      />

      {/* Payment mode */}
      <div>
        <label className="ddm-section-label block mb-1.5">Mode</label>
        <div className="flex flex-wrap gap-1.5">
          {PAYMENT_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setForm(f => ({ ...f, paymentMode: mode }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                form.paymentMode === mode
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-600'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Date */}
      <div>
        <label className="ddm-section-label block mb-1.5">Date</label>
        <input type="date" name="paymentDate" value={form.paymentDate} onChange={handleChange} required
          max={maxDate}
          aria-label="Payment date"
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white appearance-none" />
      </div>

      {/* Reference */}
      <div>
        <label className="ddm-section-label block mb-1.5">Reference</label>
        <input type="text" name="reference" value={form.reference} onChange={handleChange} placeholder="Txn / cheque no."
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
      </div>

      {!form.paymentDate && (
        <p role="alert" className="text-xs font-semibold text-red-700">Payment date is required.</p>
      )}

      {blockedMessage && (
        <p role="alert" className="text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-2.5 py-2">
          {blockedMessage}
        </p>
      )}

      <button type="submit" disabled={loading || !form.amount || !form.paymentDate || Boolean(blockedMessage)} className="ddm-btn-primary w-full justify-center">
        {loading ? <TumblerSpinner size={16} /> : <CreditCard size={15} />}
        {loading ? 'Recording…' : submitLabel}
      </button>
    </form>
  );
}
