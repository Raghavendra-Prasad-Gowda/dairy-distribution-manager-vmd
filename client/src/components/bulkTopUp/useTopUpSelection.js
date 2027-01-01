import { useMemo } from 'react';

export default function useTopUpSelection({ entities, search, picked, entryKey, amounts, setPicked }) {
  // Memoised so the derived useMemos below don't re-run on every render
  // just because `?? []` allocates a fresh array each time.
  const list = useMemo(() => entities ?? [], [entities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(e =>
      e.name.toLowerCase().includes(q) || (e.route ?? '').toLowerCase().includes(q)
    );
  }, [list, search]);

  const pickedList = useMemo(
    () => picked.map(id => list.find(e => e.id === id)).filter(Boolean),
    [picked, list]
  );

  const entries = useMemo(
    () => pickedList
      .map(e => ({ [entryKey]: e.id, amount: Number(amounts[e.id]) }))
      .filter(e => Number.isFinite(e.amount) && e.amount > 0),
    [pickedList, amounts, entryKey]
  );
  const total = entries.reduce((s, e) => s + e.amount, 0);
  const missingCount = pickedList.length - entries.length;

  const toggle = (id) =>
    setPicked(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  // Select-all acts on what's currently visible, so it composes with the search
  // box (search "route 3", select all → only that route gets picked).
  const allFilteredPicked =
    filtered.length > 0 && filtered.every(e => picked.includes(e.id));

  const toggleAllFiltered = () =>
    setPicked((prev) => {
      const ids = filtered.map(e => e.id);
      return allFilteredPicked
        ? prev.filter(id => !ids.includes(id))
        : [...new Set([...prev, ...ids])];
    });

  return {
    list,
    filtered,
    pickedList,
    entries,
    total,
    missingCount,
    toggle,
    allFilteredPicked,
    toggleAllFiltered,
  };
}
