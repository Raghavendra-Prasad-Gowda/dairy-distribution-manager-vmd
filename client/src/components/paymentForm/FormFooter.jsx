import { CreditCard } from 'lucide-react';
import { TumblerSpinner } from '../ui/BrandedLoader';

export default function FormFooter({ form, loading, blockedMessage, submitLabel }) {
  const incomplete = !form.amount || !form.paymentDate;
  return (
    <>
      {!form.paymentDate && (
        <p role="alert" className="text-xs font-semibold text-red-700">Payment date is required.</p>
      )}

      {blockedMessage && (
        <p role="alert" className="text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg px-2.5 py-2">
          {blockedMessage}
        </p>
      )}

      <button type="submit" disabled={loading || incomplete || Boolean(blockedMessage)} className="ddm-btn-primary w-full justify-center">
        {loading ? <TumblerSpinner size={16} /> : <CreditCard size={15} />}
        {loading ? 'Recording…' : submitLabel}
      </button>
    </>
  );
}
