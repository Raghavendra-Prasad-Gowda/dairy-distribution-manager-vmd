import React, { useMemo } from 'react';
import { Printer, ChevronDown, ChevronRight, AlertCircle, FileText } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import DispatchStockSummaryView from '../../components/DispatchStockSummary';
import { buildDispatchStockSummary } from '../../utils/salespersonProductStatement';
import useStatementRows from './myStatement/useStatementRows';
import StatementTable from './myStatement/StatementTable';
import StatementCards from './myStatement/StatementCards';
import DateFilters from './myStatement/DateFilters';
import ViewSwitcher from './myStatement/ViewSwitcher';
import SummaryCards from './myStatement/SummaryCards';
import VolumeCards from './myStatement/VolumeCards';

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MyStatement() {

  const {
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
  } = useStatementRows();

  const closingBalance = rows.length ? rows[rows.length - 1].closingBalance : 0;
  const totalGiven     = rows.reduce((s, r) => s + r.stockGiven, 0);
  const totalCollected = rows.reduce((s, r) => s + r.amountPaid, 0);
  const totalCrates    = rows.reduce((s, r) => s + (r.items ?? []).reduce((s2, i) => s2 + i.crates, 0), 0);
  const totalLitres    = rows.reduce((s, r) => s + (r.items ?? []).reduce((s2, i) => s2 + i.litres, 0), 0);
  const isOwing  = closingBalance > 0;
  const isCredit = closingBalance < 0;

  // Dispatch Stock Summary view — Brand → Category → Product, reusing the
  // same `rows` data already fetched above (no extra API call).
  const dispatchSummary = useMemo(() => buildDispatchStockSummary(rows), [rows]);
  const hasContent      = view === 'balance' ? rows.length > 0 : dispatchSummary.brands.length > 0;

  return (
    <div className="flex flex-col h-full">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 bg-emerald-800 flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText size={17} className="text-emerald-300 flex-shrink-0" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white leading-tight">My Statement</h1>
            <p className="text-emerald-300 text-xs truncate">Account statement</p>
          </div>
        </div>
        {hasContent && (
          <button
            onClick={() =>
              window.open(`/print/salesman-my-statement?from=${from}&to=${to}&type=${view}`, '_blank')
            }
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white border border-emerald-600 hover:border-emerald-400 px-3 py-1.5 rounded-lg transition flex-shrink-0"
          >
            <Printer size={13} /> Print
          </button>
        )}
      </div>

      {/* ── Scrollable content ──────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        <div className="p-3 md:p-6 max-w-4xl mx-auto space-y-3">

          {/* ── Date filters ────────────────────────────────────────── */}
          <DateFilters from={from} setFrom={setFrom} to={to} setTo={setTo} />

          {/* ── View switcher ───────────────────────────────────────── */}
          <ViewSwitcher setView={setView} view={view} />

          {view === 'dispatch' ? (
            <DispatchStockSummaryView
              summary={dispatchSummary}
              loading={loading}
              error={error}
            />
          ) : (
          <>
          {/* ── Summary cards ───────────────────────────────────────── */}
          <SummaryCards
            rows={rows}
            totalGiven={totalGiven}
            totalCollected={totalCollected}
            isOwing={isOwing}
            isCredit={isCredit}
            closingBalance={closingBalance}
          />

          {<VolumeCards rows={rows} totalCrates={totalCrates} totalLitres={totalLitres} />}

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm">
              <AlertCircle size={15} className="flex-shrink-0" /> {error}
            </div>
          )}

          {/* ── Statement content ─────────────────────────────────────── */}
          {loading ? (
            <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-sm py-12">
              <BrandedLoader size="sm" hideBrand inlinePadY="py-0" />
            </div>
          ) : rows.length === 0 && !error ? (
            <div className="bg-white border-2 border-slate-300 rounded-2xl shadow-sm py-12 text-center text-slate-400 text-sm">
              No data for this period
            </div>
          ) : rows.length > 0 && (
            <>
              {/* Expand-all control */}
              {expandableIndices.length > 0 && (
                <div className="flex items-center justify-between px-1">
                  <p className="text-[11px] text-slate-400 font-medium">
                    {rows.length} day{rows.length !== 1 ? 's' : ''} · tap a row to expand
                  </p>
                  <button
                    onClick={allExpanded ? collapseAll : expandAll}
                    className="flex items-center gap-1 text-xs font-semibold text-emerald-700"
                  >
                    {allExpanded
                      ? <><ChevronRight size={12} /> Collapse All</>
                      : <><ChevronDown  size={12} /> Expand All</>}
                  </button>
                </div>
              )}

              {/* ══ MOBILE: card list (hidden on md+) ══════════════════ */}
              <StatementCards
                rows={rows}
                toggleRow={toggleRow}
                expandedRows={expandedRows}
                totalGiven={totalGiven}
                totalCollected={totalCollected}
                isOwing={isOwing}
                isCredit={isCredit}
                closingBalance={closingBalance}
              />

              {/* ══ DESKTOP: table (hidden below md) ═══════════════════ */}
              <StatementTable
                rows={rows}
                expandableIndices={expandableIndices}
                allExpanded={allExpanded}
                collapseAll={collapseAll}
                expandAll={expandAll}
                expandedRows={expandedRows}
                toggleRow={toggleRow}
                totalGiven={totalGiven}
                totalCollected={totalCollected}
                isOwing={isOwing}
                isCredit={isCredit}
                closingBalance={closingBalance}
              />
            </>
          )}
          </>
          )}

        </div>
      </div>
    </div>
  );
}
