import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import PinModal from '../../components/PinModal';
import { useNotification } from '../../context/NotificationContext';
import { getIndiaDate } from '../../utils/dateUtils';
import { DateRange } from '../../components/ReportFilters';
import { toneFor, ALL } from './profitLoss/shared';
import ProfitDetail from './profitLoss/ProfitDetail';
import ProfitSidebar from './profitLoss/ProfitSidebar';
import Reconciliation from './profitLoss/Reconciliation';
import ProfitSummaryCards from './profitLoss/ProfitSummaryCards';
import UnpricedWarning from './profitLoss/UnpricedWarning';
import { usePlPinGate } from './profitLoss/usePlPinGate';
import { useProfitLoss } from './profitLoss/useProfitLoss';

export default function SalesmanProfitLoss() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const today = getIndiaDate();

  const { settingsLoading, needsPin, markVerified } = usePlPinGate();

  // Opens on "today's P&L"; widening the range gives the range view.
  const [from, setFrom]         = useState(today);
  const [to, setTo]             = useState(today);
  const [search, setSearch]     = useState('');
  const [selected, setSelected] = useState(ALL);
  // Collapsed by default — most visits don't need the bridge to the Dairy
  // Statement, only the occasional "why doesn't this match" check.
  const [showRecon, setShowRecon] = useState(false);

  const { data, loading } = useProfitLoss({ from, to, enabled: !settingsLoading && !needsPin, notify });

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
        onSuccess={markVerified}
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
      {!loading && data && <ProfitSummaryCards totals={totals} tone={totalTone} />}

      {/* Bridges Cost of Goods Dispatched to the Dairy Statement's Bill for the
          same range — the two never claim to be the same figure, so show the
          difference instead of leaving people to hand-add three brand tabs. */}
      <Reconciliation
        loading={loading}
        data={data}
        setShowRecon={setShowRecon}
        showRecon={showRecon}
      />

      {!loading && data?.unpriced?.length > 0 && <UnpricedWarning unpriced={data.unpriced} />}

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
          <ProfitDetail selected={selected} salesperson={selectedSp} data={data} totals={totals} />
        </div>
      )}
    </div>
  );
}

