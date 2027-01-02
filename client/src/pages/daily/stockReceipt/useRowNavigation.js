import { useRef, useMemo } from 'react';
import { sortCategoryGroups } from '../../../utils/productLayout';

export default function useRowNavigation({ search, products, categories, setCollapsedCategories }) {
  const inputRefs = useRef({});

  // ─── Keyboard nav ─────────────────────────────────────────────────────────
  const groupedData = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? products.filter(p => p.name.toLowerCase().includes(q) || (p.category ?? '').toLowerCase().includes(q))
      : products;
    const grouped = filtered.reduce((acc, p) => {
      const key = p.category || 'Other';
      if (!acc[key]) acc[key] = [];
      acc[key].push(p);
      return acc;
    }, {});
    return sortCategoryGroups(grouped, categories);
  }, [products, categories, search]);
  const allFiltered = useMemo(() => groupedData.flatMap(([, items]) => items), [groupedData]);

  const handleKeyDown = (e, productId) => {
    if (e.key !== 'Enter' && e.key !== 'Tab') return;
    const idx = allFiltered.findIndex(p => p.id === productId);
    if (idx < allFiltered.length - 1) {
      e.preventDefault();
      inputRefs.current[allFiltered[idx + 1]?.id]?.focus();
    }
  };
  const expandAll  = () => { const n = {}; groupedData.forEach(([c]) => { n[c] = false; }); setCollapsedCategories(n); };
  const collapseAll = () => { const n = {}; groupedData.forEach(([c]) => { n[c] = true;  }); setCollapsedCategories(n); };

  return { inputRefs, groupedData, handleKeyDown, expandAll, collapseAll };
}
