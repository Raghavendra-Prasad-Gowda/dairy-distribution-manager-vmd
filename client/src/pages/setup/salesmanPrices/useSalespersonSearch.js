import { useMemo, useState } from 'react';

/** The sidebar's search box: filters salespeople by name or route. */
export default function useSalespersonSearch(salespeople) {
  const [spSearch, setSpSearch] = useState('');
  const filteredSalespeople = useMemo(() => {
    const q = spSearch.trim().toLowerCase();
    if (!q) return salespeople;
    return salespeople.filter(
      (s) => s.name.toLowerCase().includes(q) || (s.route ?? '').toLowerCase().includes(q)
    );
  }, [salespeople, spSearch]);
  return { spSearch, setSpSearch, filteredSalespeople };
}
