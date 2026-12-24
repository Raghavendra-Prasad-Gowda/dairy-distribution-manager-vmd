export const PRICE_MASK = '****';

/**
 * Returns `text` (a formatted per-unit price the dairy charges on stock receipts), or **** for the accountant.
 * Our own selling prices (dispatches, salesperson statements, bills) are not masked. Display only: totals are
 * still computed from the real price, and the API still returns it.
 */
export function maskPrice(text) {
  try {
    if (JSON.parse(localStorage.getItem('user'))?.role === 'accountant') return PRICE_MASK;
  } catch {
    // an unreadable session is signed out by AuthContext
  }
  return text;
}
