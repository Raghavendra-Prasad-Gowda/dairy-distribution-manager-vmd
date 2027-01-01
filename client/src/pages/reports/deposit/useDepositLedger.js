import { useState } from 'react';
import api from '../../../api/axios';
import { useApiResource } from '../../../hooks/useApiResource';

export default function useDepositLedger({ notify, activeBrandId, from, to }) {
  const [collapsed, setCollapsed]         = useState(new Set());

  // Deposit top-up row pending delete confirmation (or null)
  const [deleteTopUpTarget, setDeleteTopUpTarget] = useState(null);

  const doDeleteTopUp = async () => {
    const target = deleteTopUpTarget;
    if (!target) return;
    notify('Deleting deposit top-up…', 'loading');
    try {
      await api.delete(`/dairy-deposit-topups/${target.id}`);
      notify('Deposit top-up deleted', 'success');
      fetchDeposit();
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to delete deposit top-up', 'error');
    }
  };

  // Deposit summary fetch. Previously this silently swallowed fetch errors
  // (.catch(() => setData(null)), no notify) — that's the "no silent
  // failures" anti-pattern CLAUDE.md calls out, so this migration also fixes
  // it: useApiResource's default notifyOnError:true now surfaces a toast.
  const { data, loading, refetch: fetchDeposit } = useApiResource(
    activeBrandId ? `/reports/deposit-summary?brandId=${activeBrandId}&from=${from}&to=${to}` : null,
    {
      // Collapse all by default when viewing more than one day; reset to
      // fully expanded for a single-day view — same net result as the old
      // fetchDeposit's setCollapsed(new Set()) + conditional re-set.
      select: (payload) => {
        setCollapsed(from !== to
          ? new Set((payload?.rows ?? []).filter(r => r.dailyDeposit > 0).map(r => r.date))
          : new Set());
        return payload;
      },
    }
  );

  // A brand switched off keeps the deposit recorded while it was on.
  const hasHistory      = !!data && (data.openingDeposit > 0 || data.rows.some(r => r.dailyDeposit > 0));
  const showLedger      = !!data && (data.depositEnabled || hasHistory);
  const daysWithDeposit = data?.rows.filter(r => r.dailyDeposit > 0).length ?? 0;

  // Excludes any carried-forward opening balance — this is an average of
  // what accrued/was added within the selected window, not the all-time total.
  const windowDeposit   = (data?.totalDeposit ?? 0) - (data?.openingDeposit ?? 0);
  const avgPerDay       = daysWithDeposit > 0 ? (windowDeposit / daysWithDeposit) : 0;
  const depositRows     = data?.rows.filter(r => r.dailyDeposit > 0) ?? [];
  const allCollapsed    = depositRows.length > 0 && depositRows.every(r => collapsed.has(r.date));

  function toggleRow(dateKey) {
    setCollapsed(prev => {
      const next = new Set(prev);
      next.has(dateKey) ? next.delete(dateKey) : next.add(dateKey);
      return next;
    });
  }

  function collapseAll() {
    setCollapsed(new Set(depositRows.map(r => r.date)));
  }

  function expandAll() {
    setCollapsed(new Set());
  }

  return {
    collapsed,
    deleteTopUpTarget,
    setDeleteTopUpTarget,
    doDeleteTopUp,
    data,
    loading,
    fetchDeposit,
    hasHistory,
    showLedger,
    daysWithDeposit,
    avgPerDay,
    depositRows,
    allCollapsed,
    toggleRow,
    collapseAll,
    expandAll,
  };
}
