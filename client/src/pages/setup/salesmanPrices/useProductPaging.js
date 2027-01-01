import { useMemo } from 'react';
import { ITEMS_PER_PAGE } from './constants';

export default function useProductPaging({
  isGlobal,
  globalProducts,
  prices,
  activeBrandId,
  showEnabledOnly,
  dirtyToggles,
  search,
  currentPage,
}) {
  // ── Filter + category-aware pagination ────────────────────────────────────────
  const filteredGrouped = useMemo(() => {
    const source = isGlobal ? globalProducts : prices;
    const brandItems = source
      .filter(p => p.brandId === activeBrandId)
      .filter(p => isGlobal || !showEnabledOnly || p.isEnabled || dirtyToggles[p.productId] !== undefined);
    const q = search.trim().toLowerCase();
    const filtered = q
      ? brandItems.filter(p =>
          p.productName.toLowerCase().includes(q) ||
          (p.category ?? '').toLowerCase().includes(q)
        )
      : brandItems;

    // Sort by layout display order (category order → product order → name)
    const sorted = [...filtered].sort((a, b) =>
      (a.categoryDisplayOrder ?? 999) - (b.categoryDisplayOrder ?? 999) ||
      (a.displayOrder ?? 999) - (b.displayOrder ?? 999) ||
      a.productName.localeCompare(b.productName)
    );

    const grouped = sorted.reduce((acc, p) => {
      const key = p.category || 'Uncategorised';
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});

    return Object.entries(grouped);
  }, [isGlobal, globalProducts, prices, activeBrandId, search, showEnabledOnly, dirtyToggles]);
  const totalFiltered = filteredGrouped.reduce((s, [, arr]) => s + arr.length, 0);

  const pages = useMemo(() => {
    const result = [];
    let page = [];
    let count = 0;
    filteredGrouped.forEach(([cat, items]) => {
      if (count + items.length > ITEMS_PER_PAGE && count > 0) {
        result.push(page); page = []; count = 0;
      }
      page.push([cat, items]);
      count += items.length;
    });
    if (page.length) result.push(page);
    return result;
  }, [filteredGrouped]);
  const totalPages  = Math.max(1, pages.length);
  const pageGroups  = pages[currentPage - 1] ?? [];
  const startIdx    = pages.slice(0, currentPage - 1).reduce((s, p) => s + p.reduce((a, [, it]) => a + it.length, 0), 0);
  const endIdx      = startIdx + pageGroups.reduce((s, [, it]) => s + it.length, 0);

  return { totalFiltered, totalPages, pageGroups, startIdx, endIdx };
}
