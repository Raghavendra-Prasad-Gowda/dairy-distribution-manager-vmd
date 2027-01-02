import { useState } from 'react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { getYesterday } from '../../utils/dateUtils';
import useDepositBrands from './deposit/useDepositBrands';
import useDepositLedger from './deposit/useDepositLedger';
import DepositLedger from './deposit/DepositLedger';
import DepositOff from './deposit/DepositOff';
import DepositDialogs from './deposit/DepositDialogs';
import DepositSummaryCards from './deposit/DepositSummaryCards';
import DepositHeading from './deposit/DepositHeading';
import DepositFilters from './deposit/DepositFilters';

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

      {/* Header and brand tabs — hidden in shell mode */}
      {!inShell && <DepositHeading brands={brands} activeBrandId={activeBrandId} onChange={setActiveBrandId} />}

      <DepositFilters
        from={from}
        to={to}
        setFrom={setFrom}
        setTo={setTo}
        data={data}
        activeBrandId={activeBrandId}
        canTopUp={isSuperAdmin && Boolean(activeBrand?.depositEnabled)}
        onTopUp={() => setTopUpOpen(true)}
      />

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
