import React, { useState, useEffect, useMemo } from 'react';
import { AlertCircle, User } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import DispatchStockSummaryView from '../../components/DispatchStockSummary';
import { buildDispatchStockSummary } from '../../utils/salespersonProductStatement';
import api from '../../api/axios';
import { BillsTab } from './salespersonStatement/BillsTab';
import useStatementData from './salespersonStatement/useStatementData';
import StatementTable from './salespersonStatement/StatementTable';
import StatementSidebar from './salespersonStatement/StatementSidebar';
import ViewSwitcher from './salespersonStatement/ViewSwitcher';
import StatementFilters from './salespersonStatement/StatementFilters';
import SelectedSalesperson from './salespersonStatement/SelectedSalesperson';
import SidebarToggle from './salespersonStatement/SidebarToggle';

export default function SalespersonStatement() {
  const [salespeople, setSalespeople] = useState([]);
  const [search, setSearch]          = useState('');
  const [selectedSp, setSelectedSp]  = useState('');
  const [spError, setSpError]        = useState('');
  const [spLoading, setSpLoading]    = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
  } = useStatementData({ selectedSp, spError });

  useEffect(() => {
    api.get('/salespeople')
      .then((r) => {
        const sp = r.data.data;
        setSalespeople(sp);
        if (sp.length) setSelectedSp(String(sp[0].id));
      })
      .catch(() => setSpError('Failed to load salespeople'))
      .finally(() => setSpLoading(false));
  }, []);

  const closingBalance  = rows.length ? rows[rows.length - 1].closingBalance : 0;
  const totalGiven      = rows.reduce((s, r) => s + r.stockGiven,  0);
  const totalCollected  = rows.reduce((s, r) => s + r.amountPaid,  0);
  // Top-ups ADD to what the salesman owes, so the closing balance already
  // contains them. Surfacing the column only when there is something to show
  // keeps the usual statement unchanged, while making the arithmetic
  // (opening + given + top-ups − collected = due) visible whenever it matters.
  const totalTopUp      = rows.reduce((s, r) => s + Number(r.topUpAmount ?? 0), 0);
  const showTopUp       = totalTopUp !== 0;
  const selectedSpObj   = salespeople.find(sp => String(sp.id) === String(selectedSp));

  const dispatchSummary = useMemo(() => buildDispatchStockSummary(rows), [rows]);
  const hasContent = view === 'balance' ? rows.length > 0 : dispatchSummary.brands.length > 0;

  const filteredSps = salespeople.filter(sp =>
    sp.name.toLowerCase().includes(search.toLowerCase()) ||
    (sp.route ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">

      {/* ── Page header ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <User size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Salesperson Statement</h1>
            <p className="text-emerald-300 text-xs">Account statement per salesperson</p>
          </div>
        </div>
      </div>

    {/* ── Split panel ──────────────────────────────────────────────── */}
    <div className="relative flex flex-1 overflow-hidden">

      {/* ── Left panel: salesperson list, collapsible ────────────────── */}
      <StatementSidebar
        sidebarCollapsed={sidebarCollapsed}
        search={search}
        setSearch={setSearch}
        spLoading={spLoading}
        filteredSps={filteredSps}
        selectedSp={selectedSp}
        setSelectedSp={setSelectedSp}
      />

      {/* ── Collapse/expand handle — a prominent floating pill straddling
           the sidebar's edge when open. When collapsed, centering it on
           the panel's own left edge (x=0) would clip half the circle off
           the viewport, so it's anchored fully inside instead — and sized
           up a bit, since it's the only cue the list still exists. ────── */}
      <SidebarToggle
        setSidebarCollapsed={setSidebarCollapsed}
        sidebarCollapsed={sidebarCollapsed}
      />

      {/* ── Right panel ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        {spLoading ? (
          <BrandedLoader />
        ) : !selectedSp ? (
          <div className="flex items-center justify-center h-full text-slate-400 text-sm">
            Select a salesperson
          </div>
        ) : (
          <>
          {<SelectedSalesperson selectedSpObj={selectedSpObj} />}
          <div className="p-5 md:p-8 space-y-6">

            {/* ── Filters ──────────────────────────────────────────── */}
            <StatementFilters
              from={from}
              to={to}
              setFrom={setFrom}
              setTo={setTo}
              view={view}
              hasContent={hasContent}
              selectedSp={selectedSp}
              rows={rows}
              closingBalance={closingBalance}
            />

            {/* ── View switcher ───────────────────────────────────────── */}
            <ViewSwitcher setView={setView} view={view} />

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                <AlertCircle size={15} className="flex-shrink-0" /> {error}
              </div>
            )}

            {view === 'dispatch' ? (
              <DispatchStockSummaryView summary={dispatchSummary} loading={loading} />
            ) : view === 'bills' ? (
              <BillsTab
                salespersonId={selectedSp}
                salespersonName={selectedSpObj?.name}
                from={from}
                to={to}
              />
            ) : (
            <>
            {/* ── Statement table ────────────────────────────────────── */}
            <StatementTable
              rows={rows}
              expandableIndices={expandableIndices}
              allExpanded={allExpanded}
              collapseAll={collapseAll}
              expandAll={expandAll}
              showTopUp={showTopUp}
              loading={loading}
              expandedRows={expandedRows}
              toggleRow={toggleRow}
              totalGiven={totalGiven}
              totalTopUp={totalTopUp}
              totalCollected={totalCollected}
              closingBalance={closingBalance}
            />
            </>
            )}
          </div>
          </>
        )}
      </div>
    </div>
    </div>
  );
}
