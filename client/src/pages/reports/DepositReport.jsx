import { useState } from 'react';
import { Droplets, Landmark } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import BrandedLoader from '../../components/ui/BrandedLoader';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { getYesterday } from '../../utils/dateUtils';
import { DateRange, PrintButton } from '../../components/ReportFilters';
import useDepositBrands from './deposit/useDepositBrands';
import useDepositLedger from './deposit/useDepositLedger';
import DepositLedger from './deposit/DepositLedger';
import DepositOff from './deposit/DepositOff';
import DepositDialogs from './deposit/DepositDialogs';
import DepositSummaryCards from './deposit/DepositSummaryCards';

export default function DepositReport({ shellActiveBrandId, shellBrands } = {}) {
  const inShell = shellActiveBrandId != null;
  const { user } = useAuth();
  const { notify } = useNotification();
  // Loading a pre-existing deposit balance is superadmin-only, mirroring the
  // requireSuperAdmin guard on the API route.
  const isSuperAdmin = user?.role === 'superadmin';
  // Changing a brand's deposit rate is full-admin only on the API.
  const canConfigure = isSuperAdmin || user?.role === 'admin';
  const [configuring, setConfiguring] = useState(false);
  const [from, setFrom]                   = useState(getYesterday());
  const [to, setTo]                       = useState(getYesterday());
  const [topUpOpen, setTopUpOpen]         = useState(false);

  const {
    brands,
    setBrands,
    activeBrandId,
    setActiveBrandId,
    depositEnabledBrands,
    activeBrand,
    brandsLoading,
  } = useDepositBrands({ shellBrands, shellActiveBrandId, inShell, notify });

  const {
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
  } = useDepositLedger({ notify, activeBrandId, from, to });

  return (
    <div className={inShell ? 'h-full overflow-y-auto bg-slate-100 pb-8' : 'bg-slate-100 min-h-screen pb-8'}>

      {/* Header — hidden in shell mode */}
      {!inShell && (
        <div className="flex items-center gap-3 px-4 md:px-6 py-3.5 bg-emerald-800">
          <Droplets size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Deposit Report</h1>
            <p className="text-emerald-300 text-xs">Deposit per litre over time</p>
          </div>
        </div>
      )}

      {/* Brand tabs — hidden in shell mode */}
      {!inShell && brands.length > 0 && (
        <div className="px-4 pt-4">
          <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={setActiveBrandId} />
        </div>
      )}

      {/* Date range */}
      <div className="mx-4 mt-4 bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center gap-3">
        <DateRange from={from} to={to} onFrom={setFrom} onTo={setTo} />
        {data?.depositEnabled && (
          <span className="text-xs text-slate-400">
            Current rate: <span className="font-semibold text-slate-600">₹{data.depositPerLitre}/L</span>
          </span>
        )}
        <div className="ml-auto self-stretch flex items-stretch gap-2">
          {isSuperAdmin && activeBrand?.depositEnabled && (
            <Button variant="soft-teal" size="sm" icon={Landmark} className="min-h-[3.5rem]" onClick={() => setTopUpOpen(true)}>
              Deposit Top-up
            </Button>
          )}
          {data && data.rows.some(r => r.dailyDeposit > 0) && (
            <PrintButton onClick={() => window.open(`/print/deposit?brandId=${activeBrandId}&from=${from}&to=${to}`, '_blank')} />
          )}
        </div>
      </div>

      <DepositDialogs
        topUpOpen={topUpOpen}
        setTopUpOpen={setTopUpOpen}
        depositEnabledBrands={depositEnabledBrands}
        notify={notify}
        from={from}
        to={to}
        setFrom={setFrom}
        setTo={setTo}
        fetchDeposit={fetchDeposit}
        deleteTopUpTarget={deleteTopUpTarget}
        setDeleteTopUpTarget={setDeleteTopUpTarget}
        doDeleteTopUp={doDeleteTopUp}
        configuring={configuring}
        activeBrand={activeBrand}
        setConfiguring={setConfiguring}
        setBrands={setBrands}
      />

      {/* Deposit not enabled */}
      <DepositOff
        loading={loading}
        data={data}
        hasHistory={hasHistory}
        canConfigure={canConfigure}
        activeBrand={activeBrand}
        setConfiguring={setConfiguring}
      />

      {/* Loading */}
      {(loading || (!inShell && brandsLoading)) && <BrandedLoader />}

      {/* Summary cards */}
      {!loading && showLedger && (
        <>
          <DepositSummaryCards
            data={data}
            daysWithDeposit={daysWithDeposit}
            avgPerDay={avgPerDay}
          />

          {/* Table */}
          <DepositLedger
            data={data}
            daysWithDeposit={daysWithDeposit}
            depositRows={depositRows}
            allCollapsed={allCollapsed}
            expandAll={expandAll}
            collapseAll={collapseAll}
            from={from}
            collapsed={collapsed}
            toggleRow={toggleRow}
            isSuperAdmin={isSuperAdmin}
            setDeleteTopUpTarget={setDeleteTopUpTarget}
          />
        </>
      )}
    </div>
  );
}
