import { getIndiaDate } from '../../utils/dateUtils';

// Paying more than what's owed is allowed — it creates/adds to a credit that
// carries forward and reduces future bills (see balanceService cascade).
export function paymentStateOf(entered, outstanding) {
  if (entered <= outstanding) return 'normal';
  return outstanding > 0 ? 'overpay' : 'credit';
}

export function prefilledForm(prefill, defaultMode) {
  return {
    amount:      String(prefill.amount ?? ''),
    paymentDate: prefill.paymentDate ?? getIndiaDate(),
    paymentMode: prefill.paymentMode ?? defaultMode,
    reference:   prefill.reference   ?? '',
  };
}
