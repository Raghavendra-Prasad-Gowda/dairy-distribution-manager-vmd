import { useApiResources } from '../../../hooks/useApiResources';
import { getIndiaDate } from '../../../utils/dateUtils';

export default function useDaySheet({ date, setSelectedSpId, setCollapsedBrands, user, isDispatcher }) {
  // Collapse state resets whenever the selected salesperson changes — paired
  // directly with each setSelectedSpId call below (rather than a generic
  // useEffect keyed on selectedSpId) so the reset lands in the same commit
  // as the selection change. A passive effect here would flush on its own
  // macrotask, leaving a window where the DOM already reflects a freshly
  // auto-selected salesperson but the reset hasn't run yet — a click to
  // expand a brand row landing in that window would get silently reverted
  // when the stale effect finally fired.

  // Salespeople with no dispatch row for this date come back from the API
  // already as blank rows (see server/controllers/reports/dailyDispatch.js) —
  // admin and dispatcher both get the full list from this one endpoint, so
  // there's no separate /salespeople call (admin-only, 403s for a dispatcher)
  // to merge in client-side.
  const { data, loading, error, refetch: fetchData } = useApiResources(
    [`/reports/daily-dispatch?date=${date}`],
    {
      notifyOnError: false,
      select: ([d]) => {
        const autoId = d.rows.find(row => row.totalAmount > 0)?.salespersonId
                       ?? d.rows[0]?.salespersonId ?? null;
        // Keep whoever is open when the sheet reloads (e.g. after Lock/Unlock) — only fall back to the
        // first salesperson with an entry when nothing is selected yet or they are no longer listed.
        setSelectedSpId(prev =>
          prev != null && d.rows.some(row => row.salespersonId === prev) ? prev : autoId
        );
        setCollapsedBrands({});
        return { ...d, forDate: date };
      },
    }
  );
  const isPastDate = date < getIndiaDate();
  const isToday     = date === getIndiaDate();

  // The previous date's data stays in `data` while the new date loads — never read its finalized flag
  // (every past day reports finalized), or today's banner flashes it.
  const isCurrentData = data?.forDate === date;
  const dayFinalized = isCurrentData && Boolean(data.isDayFinalized);

  // Dispatcher's lock/unlock is only actionable today, before finalization —
  // admin/superadmin are completely unrestricted, unchanged.
  // The accountant is limited to today too, and also loses it once the day is finalized.
  const isAccountant = user?.role === 'accountant';
  const canToggleLock = isAccountant ? isToday && !dayFinalized : (!isDispatcher || (isToday && !dayFinalized));

  return {
    data,
    loading,
    error,
    fetchData,
    isPastDate,
    isToday,
    isCurrentData,
    dayFinalized,
    isAccountant,
    canToggleLock,
  };
}
