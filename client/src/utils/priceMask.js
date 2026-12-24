export const PRICE_MASK = '****';

/**
 * Returns `text` (a formatted per-unit price), or **** for the accountant. Display only: totals are still
 * computed from the real price, and the API still returns it. Reads the stored session user so that
 * non-component code (the bill PDF) can use it too.
 */
export function maskPrice(text) {
  try {
    if (JSON.parse(localStorage.getItem('user'))?.role === 'accountant') return PRICE_MASK;
  } catch {
    // an unreadable session is signed out by AuthContext
  }
  return text;
}
