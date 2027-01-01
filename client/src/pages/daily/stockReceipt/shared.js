import api from '../../../api/axios';

// Colour palette cycling across route pills
export const ROUTE_COLORS = [
  { pill: 'bg-sky-500 text-white border-sky-500 shadow-sm',       pillInactive: 'bg-white text-sky-600 border-sky-200 hover:border-sky-400',     dot: 'bg-sky-400',     ring: 'focus:ring-sky-400' },
  { pill: 'bg-violet-500 text-white border-violet-500 shadow-sm', pillInactive: 'bg-white text-violet-600 border-violet-200 hover:border-violet-400', dot: 'bg-violet-400', ring: 'focus:ring-violet-400' },
  { pill: 'bg-amber-500 text-white border-amber-500 shadow-sm',   pillInactive: 'bg-white text-amber-600 border-amber-200 hover:border-amber-400',   dot: 'bg-amber-400',   ring: 'focus:ring-amber-400' },
  { pill: 'bg-rose-500 text-white border-rose-500 shadow-sm',     pillInactive: 'bg-white text-rose-600 border-rose-200 hover:border-rose-400',     dot: 'bg-rose-400',   ring: 'focus:ring-rose-400' },
  { pill: 'bg-emerald-500 text-white border-emerald-500 shadow-sm', pillInactive: 'bg-white text-emerald-600 border-emerald-200 hover:border-emerald-400', dot: 'bg-emerald-400', ring: 'focus:ring-emerald-400' },
];

export function calcContainerDisplay(units, containerType, unitsPerContainer) {
  if (!containerType || !unitsPerContainer || !units) return '—';
  const count = parseFloat(units) / unitsPerContainer;
  if (count <= 0) return '—';
  const label = containerType.charAt(0).toUpperCase() + containerType.slice(1);
  return `${Number.isInteger(count) ? count : count.toFixed(2)} ${label}${count !== 1 ? 's' : ''}`;
}

export async function fetchBalance(brandId, date) {
  const r = await api.get(`/dairy-balance?date=${date}`);
  const entry = (r.data.data?.brands ?? []).find(b => b.brandId === brandId);
  if (!entry) return { opening: 0, stockValue: 0, depositValue: 0, paid: 0, closing: 0 };
  return {
    opening: entry.openingBalance,
    stockValue: entry.stockValue,
    depositValue: Number(entry.depositValue ?? 0),
    paid: entry.amountPaid,
    closing: entry.closingBalance,
  };
}
