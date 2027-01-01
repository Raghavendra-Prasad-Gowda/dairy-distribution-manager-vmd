import { useState } from 'react';
import { getFirstDayOfMonth, getIndiaDate } from '../../../utils/dateUtils';
import { useApiResource } from '../../../hooks/useApiResource';
import { withComputedFields } from './format';

export default function useStatementRows() {
  const [from, setFrom]           = useState(getFirstDayOfMonth());
  const [to, setTo]               = useState(getIndiaDate());
  const [expandedRows, setExpandedRows] = useState(new Set());

  // 'balance'  — the existing day-by-day opening/billed/paid/closing statement
  // 'dispatch' — this salesman's own Dispatch Stock Summary for the whole
  //              date range (same shape/columns as the admin view)
  const [view, setView] = useState('balance');

  const { data: rows, loading, error } = useApiResource(
    `/salesperson-statement/me?from=${from}&to=${to}`,
    {
      initialData: [],
      notifyOnError: false,
      // Collapse any expanded rows whenever a new report loads — mirrors the
      // old fetchReport's setExpandedRows(new Set()) at fetch-start; the
      // table is hidden behind BrandedLoader while loading either way.
      select: (payload) => {
        setExpandedRows(new Set());
        return payload.map((row) => ({ ...row, items: withComputedFields(row.items) }));
      },
    }
  );

  const expandableIndices = rows.reduce((acc, r, i) => {
    if (r.items?.length > 0 || r.payments?.length > 0 || r.topUps?.length > 0) acc.push(i);
    return acc;
  }, []);

  const allExpanded =
    expandableIndices.length > 0 &&
    expandableIndices.every(i => expandedRows.has(i));

  function toggleRow(i) {
    setExpandedRows(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }
  function expandAll()   { setExpandedRows(new Set(expandableIndices)); }
  function collapseAll() { setExpandedRows(new Set()); }

  return {
    from,
    setFrom,
    to,
    setTo,
    expandedRows,
    view,
    setView,
    rows,
    loading,
    error,
    expandableIndices,
    allExpanded,
    toggleRow,
    expandAll,
    collapseAll,
  };
}
