export const ITEMS_PER_PAGE = 10;

export const GLOBAL_ID = 'global';

export const formatPrice = (v) =>
  v > 0
    ? `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`
    : '—';
