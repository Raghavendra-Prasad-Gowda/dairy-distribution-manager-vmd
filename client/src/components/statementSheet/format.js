import { formatQty } from '../../utils/format';

/** A dash for a missing figure. */
export function fmtQty(n) {
  return n == null ? '—' : formatQty(n);
}
