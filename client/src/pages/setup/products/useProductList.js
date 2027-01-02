import { useState, useMemo } from 'react';
import { ITEMS_PER_PAGE } from './form';
import { sortCategoryGroups } from '../../../utils/productLayout';

export default function useProductList({ activeBrandId, products, categories }) {
  const [search, setSearch]         = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Reset search + pagination when the active brand changes, and pagination
  // alone when the search term changes. Adjusted during render (rather than
  // in an Effect) since this is just state derived from other state —
  // see https://react.dev/learn/you-might-not-need-an-effect
  const [prevActiveBrandId, setPrevActiveBrandId] = useState(activeBrandId);
  const [prevSearch, setPrevSearch] = useState(search);

  if (activeBrandId && activeBrandId !== prevActiveBrandId) {
    setPrevActiveBrandId(activeBrandId);
    setPrevSearch('');
    setSearch('');
    setCurrentPage(1);
  } else if (search !== prevSearch) {
    setPrevSearch(search);
    setCurrentPage(1);
  }

  // ── Filter + category-aware pagination ────────────────────────────────────────
  const filteredGrouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? products.filter(p => p.name.toLowerCase().includes(q) || (p.category ?? '').toLowerCase().includes(q))
      : products;

    const grouped = filtered.reduce((acc, p) => {
      const key = p.category || 'Uncategorised';
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});

    return sortCategoryGroups(grouped, categories);
  }, [products, categories, search]);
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
  const totalPages   = Math.max(1, pages.length);
  if (currentPage > totalPages) setCurrentPage(totalPages);
  const pageGroups   = pages[currentPage - 1] ?? [];
  const startIdx     = pages.slice(0, currentPage - 1).reduce((s, p) => s + p.reduce((a, [, it]) => a + it.length, 0), 0);
  const endIdx       = startIdx + pageGroups.reduce((s, [, it]) => s + it.length, 0);

  return {
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    totalFiltered,
    totalPages,
    pageGroups,
    startIdx,
    endIdx,
  };
}
