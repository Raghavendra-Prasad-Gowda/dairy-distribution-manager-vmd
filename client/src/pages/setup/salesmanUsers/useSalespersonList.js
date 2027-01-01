import { useApiResource } from '../../../hooks/useApiResource';
import { useState, useMemo } from 'react';
import { ITEMS_PER_PAGE } from './constants';

export default function useSalespersonList() {
  const { data: salespeople, loading, refetch: loadSalespeople, setData: setSalespeople } =
    useApiResource('/salespeople?all=true', { initialData: [] });
  const [search, setSearch]                 = useState('');
  const [currentPage, setCurrentPage]       = useState(1);

  // Reset pagination when the search term changes. Adjusted during render
  // (rather than in an Effect) since this is just state derived from other
  // state — see https://react.dev/learn/you-might-not-need-an-effect
  const [prevSearch, setPrevSearch] = useState(search);

  if (search !== prevSearch) {
    setPrevSearch(search);
    setCurrentPage(1);
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return salespeople;
    return salespeople.filter(sp =>
      sp.name.toLowerCase().includes(q) ||
      (sp.route ?? '').toLowerCase().includes(q) ||
      (sp.phone ?? '').toLowerCase().includes(q) ||
      (sp.username ?? '').toLowerCase().includes(q)
    );
  }, [salespeople, search]);
  const totalFiltered = filtered.length;
  const totalPages    = Math.max(1, Math.ceil(totalFiltered / ITEMS_PER_PAGE));
  if (currentPage > totalPages) setCurrentPage(totalPages);
  const startIdx      = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIdx        = Math.min(startIdx + ITEMS_PER_PAGE, totalFiltered);
  const paged         = filtered.slice(startIdx, endIdx);

  return {
    salespeople,
    loading,
    loadSalespeople,
    setSalespeople,
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    totalFiltered,
    totalPages,
    startIdx,
    endIdx,
    paged,
  };
}
