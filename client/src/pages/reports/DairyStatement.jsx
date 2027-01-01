import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, AlertCircle } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import { getFirstDayOfMonth, getIndiaDate } from '../../utils/dateUtils';
import { useApiResource } from '../../hooks/useApiResource';
import api from '../../api/axios';
import { DateRange, SelectFilter, BalanceBanner, PrintButton } from '../../components/ReportFilters';
import DairyStatementTable from './dairyStatement/DairyStatementTable';
import StatementHeader from './dairyStatement/StatementHeader';

export default function DairyStatement({ shellActiveBrandId, shellBrands } = {}) {
  const inShell = shellActiveBrandId != null;
  const [brands, setBrands]        = useState(shellBrands ?? []);
  const [activeBrandId, setActive] = useState(shellActiveBrandId ?? null);
  const [from, setFrom]            = useState(getFirstDayOfMonth());
  const [to, setTo]                = useState(getIndiaDate());
  const [brandsError, setBrandsError] = useState('');
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [routes, setRoutes]             = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');

  const { data: rows, loading, error: reportError } = useApiResource(
    activeBrandId ? `/reports/dairy-statement?brandId=${activeBrandId}&from=${from}&to=${to}` : null,
    {
      initialData: [],
      notifyOnError: false,
      // Collapse any expanded date rows whenever a new report loads — mirrors
      // the old fetchReport's setExpandedRows(new Set()) at fetch-start; the
      // table is hidden behind BrandedLoader while loading either way.
      select: (payload) => { setExpandedRows(new Set()); return payload; },
    }
  );
  const error = reportError || brandsError;

  // Filter rows to only dates that have receipts for the selected route.
  const visibleRows = selectedRouteId
    ? rows.filter(row => row.receipts?.some(r => String(r.routeId) === String(selectedRouteId)))
    : rows;

  // Use date strings as keys so filtering doesn't break expanded-state indices.
  const expandableDates = visibleRows
    .filter(r => r.receipts?.length > 0 || r.payments?.length > 0 || r.topUps?.length > 0)
    .map(r => r.date);
  const allExpanded = expandableDates.length > 0 && expandableDates.every(d => expandedRows.has(d));

  function toggleRow(date) {
    setExpandedRows(prev => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    });
  }
  function expandAll()   { setExpandedRows(new Set(expandableDates)); }
  function collapseAll() { setExpandedRows(new Set()); }

  const [brandsLoading, setBrandsLoading] = useState(true);
  useEffect(() => {
    if (inShell) return;
    api.get('/brands')
      .then((r) => { const b = r.data.data; setBrands(b); if (b.length) setActive(b[0].id); })
      .catch(() => setBrandsError('Failed to load brands'))
      .finally(() => setBrandsLoading(false));
  }, [inShell]);

  useEffect(() => {
    // Syncs local activeBrandId/brands state from the shell parent's props —
    // the same pattern repeated across every shell-aware setup/report page
    // (CategorySetup, RouteSetup, BrandsSetup, SalespersonStatement, …).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (inShell) { setActive(shellActiveBrandId); setBrands(shellBrands ?? []); }
  }, [shellActiveBrandId, shellBrands, inShell]);

  useEffect(() => {
    if (!activeBrandId) return;
    let cancelled = false;
    (async () => {
      setSelectedRouteId('');
      try {
        const r = await api.get(`/routes?brandId=${activeBrandId}`);
        if (!cancelled) setRoutes(r.data.data ?? []);
      } catch {
        if (!cancelled) setRoutes([]);
      }
    })();
    return () => { cancelled = true; };
  }, [activeBrandId]);

  const closingBalance = rows.length ? rows[rows.length - 1].closingBalance : 0;
  // Top-ups ADD to what is owed to the brand, so the closing balance already
  // contains them. Shown only when the range has any, and never in the
  // route-filtered view — a top-up belongs to the brand, not to one route.
  const totalTopUp = rows.reduce((s, r) => s + Number(r.topUpAmount ?? 0), 0);
  const showTopUp  = !selectedRouteId && totalTopUp !== 0;

  return (
    <div className="flex flex-col h-full">

      {/* ── Page header — hidden in shell mode ──────────────────────── */}
      {<StatementHeader inShell={inShell} />}

    <div className="flex-1 overflow-y-auto">
    <div className="p-5 md:p-8 max-w-5xl mx-auto space-y-6">

      {!inShell && brands.length > 0 && (
        <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={setActive} />
      )}

      {/* ── Filters ──────────────────────────────────────────────────── */}
      <div className="ddm-card overflow-hidden">
        <div className="p-3 flex flex-wrap gap-3 items-stretch">
          <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} fromMax={getIndiaDate()} toMax={getIndiaDate()} />
          {routes.length > 0 && (
            <SelectFilter label="Route" value={selectedRouteId}
              onChange={v => { setSelectedRouteId(v); setExpandedRows(new Set()); }}>
              <option value="">All Routes</option>
              {routes.map(rt => (
                <option key={rt.id} value={rt.id}>{rt.routeNumber}</option>
              ))}
            </SelectFilter>
          )}
        {rows.length > 0 && activeBrandId && (
          <PrintButton
            onClick={() => {
              const selectedRoute = routes.find(rt => String(rt.id) === String(selectedRouteId));
              const routeParam    = selectedRouteId ? `&routeId=${selectedRouteId}` : '';
              const routeNumParam = selectedRoute ? `&routeNumber=${encodeURIComponent(selectedRoute.routeNumber)}` : '';
              window.open(`/print/dairy-statement?brandId=${activeBrandId}&from=${from}&to=${to}${routeParam}${routeNumParam}`, '_blank');
            }}
          />
        )}
        </div>
        {rows.length > 0 && <BalanceBanner label="Balance" amount={closingBalance} owingText="You owe" />}
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          <AlertCircle size={15} className="flex-shrink-0" /> {error}
        </div>
      )}

      {/* ── Statement table ───────────────────────────────────────────── */}
      <div className="ddm-card overflow-hidden">
        <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white">Account Statement</h2>
            <p className="text-xs text-slate-400">
              {visibleRows.length} day{visibleRows.length !== 1 ? 's' : ''} · tap a row to see receipt &amp; payment details
            </p>
          </div>
          {expandableDates.length > 0 && (
            <button
              onClick={allExpanded ? collapseAll : expandAll}
              className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition whitespace-nowrap flex-shrink-0"
            >
              {allExpanded
                ? <><ChevronRight size={13} /> Collapse All</>
                : <><ChevronDown  size={13} /> Expand All</>}
            </button>
          )}
        </div>
        <div className="overflow-auto max-h-[60vh] table-pin table-pin-compact">
          <DairyStatementTable
            showTopUp={showTopUp}
            selectedRouteId={selectedRouteId}
            loading={loading}
            inShell={inShell}
            brandsLoading={brandsLoading}
            visibleRows={visibleRows}
            expandedRows={expandedRows}
            toggleRow={toggleRow}
            rows={rows}
            totalTopUp={totalTopUp}
          />
        </div>
      </div>
    </div>
    </div>
    </div>
  );
}
