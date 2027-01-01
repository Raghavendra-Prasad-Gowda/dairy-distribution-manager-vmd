import { useMemo } from 'react';
import { buildTable, sumBrands } from './table';

export default function useSheetView({ data, search, selectedSpId, showZeroQty, setCollapsedBrands }) {
  // ── Derived values ──────────────────────────────────────────────────────────
  const filteredRows = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return q ? data.rows.filter(r => r.salespersonName.toLowerCase().includes(q)) : data.rows;
  }, [data, search]);

  const selectedRow = useMemo(
    () => data?.rows.find(r => r.salespersonId === selectedSpId) ?? null,
    [data, selectedSpId],
  );

  const tableData = useMemo(
    () => (data && selectedRow ? buildTable(data.brands, selectedRow.items, showZeroQty) : []),
    [data, selectedRow, showZeroQty]
  );
  const tableTotals = useMemo(() => sumBrands(tableData), [tableData]);

  const activeCount = useMemo(
    () => (data?.rows ?? []).filter(r => r.totalAmount > 0).length,
    [data],
  );

  const grandTotalAll = useMemo(
    () => (data?.rows ?? []).reduce((s, r) => s + r.totalAmount, 0),
    [data],
  );
  const expandAll   = () => { const n = {}; tableData.forEach(b => { n[b.brandId] = false; }); setCollapsedBrands(n); };
  const collapseAll = () => { const n = {}; tableData.forEach(b => { n[b.brandId] = true;  }); setCollapsedBrands(n); };

  return {
    filteredRows,
    selectedRow,
    tableData,
    tableTotals,
    activeCount,
    grandTotalAll,
    expandAll,
    collapseAll,
  };
}
