import { useRef, useMemo } from 'react';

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
    const catOrderMap = Object.fromEntries(categories.map(c => [c.name, c.displayOrder]));
    return Object.entries(grouped).sort(([a], [b]) => {
      const oa = catOrderMap[a] ?? 9999;
      const ob = catOrderMap[b] ?? 9999;
      return oa !== ob ? oa - ob : a.localeCompare(b);
    });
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
