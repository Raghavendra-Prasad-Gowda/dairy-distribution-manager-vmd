import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import PinModal from '../../components/PinModal';
import { useNotification } from '../../context/NotificationContext';
import { getIndiaDate, formatCurrency } from '../../utils/dateUtils';
import api from '../../api/axios';
import { DateRange } from '../../components/ReportFilters';
import { toneFor, ALL } from './profitLoss/shared';
import { OverallPanel } from './profitLoss/OverallPanel';
import { SalespersonPanel } from './profitLoss/SalespersonPanel';
import ProfitSidebar from './profitLoss/ProfitSidebar';
import Reconciliation from './profitLoss/Reconciliation';

export default function SalesmanProfitLoss() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const today = getIndiaDate();

  // Settings gate — fetch whether the P&L PIN is required before rendering.
  // Fail-closed: plPinEnabled defaults to true so the gate stays visible
  // if the request fails.
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [plPinEnabled,    setPlPinEnabled]    = useState(true);

  // PIN gate — mount-scoped: resets to false every time the page mounts,
  // so the PIN is required on every visit (no sessionStorage caching).
  const [pinVerified, setPinVerified] = useState(false);

  // Fetch the PIN gate setting once on mount.
  useEffect(() => {
    api.get('/pin/settings')
      .then(r => setPlPinEnabled(r.data.data.plPinEnabled))
      .catch(() => {}) // fail-closed: plPinEnabled stays true
      .finally(() => setSettingsLoading(false));
  }, []);

  // needsPin is the single source of truth: gate is only active when the
  // feature is enabled AND the admin hasn't verified the PIN this visit.
  const needsPin = plPinEnabled && !pinVerified;

  // Opens on "today's P&L"; widening the range gives the range view.
  const [from, setFrom]         = useState(today);
  const [to, setTo]             = useState(today);
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [selected, setSelected] = useState(ALL);
  // Collapsed by default — most visits don't need the bridge to the Dairy
  // Statement, only the occasional "why doesn't this match" check.
  const [showRecon, setShowRecon] = useState(false);

  // Fetch lives inside the effect so no state is set synchronously during
  // render, and the `cancelled` flag drops a slow in-flight response if the
  // dates change again before it lands — otherwise an earlier, slower request
  // could overwrite the newer range's figures.
  useEffect(() => {
    if (settingsLoading || needsPin) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const r = await api.get(`/reports/profit-loss?from=${from}&to=${to}`);
        if (!cancelled) setData(r.data.data);
      } catch (e) {
        if (cancelled) return;
        setData(null);
        notify(e.response?.data?.error ?? 'Failed to load profit & loss', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [from, to, notify, settingsLoading, needsPin]);

  const salespeople = useMemo(() => data?.salespeople ?? [], [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return salespeople;
    return salespeople.filter(s =>
      s.name.toLowerCase().includes(q) || (s.route ?? '').toLowerCase().includes(q)
    );
  }, [salespeople, search]);

  const selectedSp = selected === ALL ? null : salespeople.find(s => s.salespersonId === selected);
  const totals     = data?.totals ?? { revenue: 0, cost: 0, profit: 0, marginPct: 0 };
  const totalTone  = toneFor(totals.profit);

  // Wait for the settings fetch before deciding whether to show the gate.
  if (settingsLoading) return <BrandedLoader />;

  // PIN gate — render PinModal and nothing else until PIN is verified
  if (needsPin) {
    return (
      <PinModal
        isOpen
        onClose={() => navigate(-1)}
        onSuccess={() => setPinVerified(true)}
        title="Enter PIN to view Profit & Loss"
        verifyPath="/pin/verify-pl"
      />
    );
  }

  return (
    <div className="flex flex-col h-full">

      {/* Page header */}
      <div className="flex items-center gap-2.5 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <TrendingUp size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Profit &amp; Loss</h1>
          <p className="text-emerald-300 text-xs">Margin earned on stock given to each salesman</p>
        </div>
      </div>

      {/* Date range */}
      <div className="flex flex-wrap items-center gap-4 px-4 md:px-6 py-2.5 bg-white border-b border-slate-200 flex-shrink-0">
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} fromMax={to} toMin={from} />
        <span className="text-xs text-slate-400">
          {from === to ? 'Showing a single day' : 'Showing a date range'}
        </span>
      </div>

      {/* Summary cards — the overall figure for the selected period */}
      {!loading && data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-4 md:px-6 py-3 bg-slate-50 border-b border-slate-200 flex-shrink-0">
          {[
            // Not "Dairy Paid"/"Dairy Earned": cost here is the dairy's cost
            // price for the units DISPATCHED, while the money actually paid to
            // the dairy is the receipt value on the Dairy Statement (a
            // different price source and a different quantity). Labelling
            // these as paid/earned invited a reconciliation that can't hold.
            { label: 'Cost of Goods Dispatched',    value: formatCurrency(totals.cost),    cls: 'text-slate-700', bg: 'bg-white border-slate-200' },
            { label: 'Revenue (Billed to Salesmen)', value: formatCurrency(totals.revenue), cls: 'text-slate-700', bg: 'bg-white border-slate-200' },
            { label: 'Profit/Loss', value: formatCurrency(totals.profit), cls: totalTone.text, bg: totalTone.bg },
            { label: 'Margin', value: `${totals.marginPct}%`, cls: totalTone.text, bg: totalTone.bg },
          ].map(({ label, value, cls, bg }) => (
            <div key={label} className={`rounded-xl border px-4 py-2.5 ${bg}`}>
              <p className="text-[11px] text-slate-500 font-medium mb-0.5">{label}</p>
              <p className={`text-lg font-bold tabular-nums ${cls}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Bridges Cost of Goods Dispatched to the Dairy Statement's Bill for the
          same range — the two never claim to be the same figure, so show the
          difference instead of leaving people to hand-add three brand tabs. */}
      <Reconciliation
        loading={loading}
        data={data}
        setShowRecon={setShowRecon}
        showRecon={showRecon}
      />

      {/* A dispatched product with no resolvable cost price is costed at 0, so
          its entire revenue lands in profit. Say so plainly rather than let the
          margin above read high for an unexplained reason. */}
      {!loading && data?.unpriced?.length > 0 && (
        <div className="flex items-start gap-2 px-4 md:px-6 py-2.5 bg-amber-50 border-b border-amber-200 flex-shrink-0">
          <AlertTriangle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800">
            <span className="font-bold">
              {data.unpriced.length} product{data.unpriced.length !== 1 ? 's' : ''} had no cost price
            </span>{' '}
            for this period, so {data.unpriced.length !== 1 ? 'they were' : 'it was'} costed at ₹0 and
            profit is overstated by that much. Set a cost price in Products setup:{' '}
            <span className="font-semibold">
              {data.unpriced.map(u => [u.brandName, u.productName].filter(Boolean).join(' ')).join(', ')}
            </span>
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex-1"><BrandedLoader /></div>
      ) : (
        <div className="flex flex-1 overflow-hidden">

          {/* ── Left sidebar — same structure as Collections ──────────── */}
          <ProfitSidebar
            search={search}
            setSearch={setSearch}
            setSelected={setSelected}
            selected={selected}
            totalTone={totalTone}
            totals={totals}
            filtered={filtered}
          />

          {/* ── Right detail panel ─────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto bg-slate-100 p-4 md:p-6">
            {selected === ALL
              ? <OverallPanel daily={data?.daily ?? []} totals={totals} />
              : <SalespersonPanel sp={selectedSp} />}
          </div>
        </div>
      )}
    </div>
  );
}

