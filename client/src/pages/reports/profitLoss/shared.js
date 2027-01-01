// Matches the avatar treatment on the Collections page so the two salesman
// sidebars read as the same component family.
export function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Profit is a loss when negative — one place decides the colour for all of it. */
export function toneFor(profit) {
  if (profit > 0) return { text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' };
  if (profit < 0) return { text: 'text-red-600',     bg: 'bg-red-50 border-red-200' };
  return { text: 'text-slate-500', bg: 'bg-slate-50 border-slate-200' };
}

export const ALL = 'all';

/**
 * Groups an already display-order-sorted product list by brand, so the
 * detail table can show a brand header the same way the pricing tab shows a
 * category header — without re-sorting (the server already ordered these by
 * brand → category → product display order).
 */
export function groupByBrand(products) {
  const map = new Map();
  for (const p of products) {
    const key = p.brandName ?? 'Other';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(p);
  }
  return [...map.entries()];
}
