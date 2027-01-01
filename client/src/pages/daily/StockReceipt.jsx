import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { getIndiaDate } from '../../utils/dateUtils';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { ROUTE_COLORS } from './stockReceipt/shared';
import useActiveBrand from './stockReceipt/useActiveBrand';
import useRouteList from './stockReceipt/useRouteList';
import useBrandBalance from './stockReceipt/useBrandBalance';
import useStockLock from './stockReceipt/useStockLock';
import useStockEntries from './stockReceipt/useStockEntries';
import useStockSave from './stockReceipt/useStockSave';
import useRowNavigation from './stockReceipt/useRowNavigation';
import ReceiptTable from './stockReceipt/ReceiptTable';
import RouteControls from './stockReceipt/RouteControls';
import BalanceCard from './stockReceipt/BalanceCard';
import useRouteQuantities from './stockReceipt/useRouteQuantities';
import useStockTotals from './stockReceipt/useStockTotals';
import EmptyNotices from './stockReceipt/EmptyNotices';
import ReceiptHeader from './stockReceipt/ReceiptHeader';
import LockControls from './stockReceipt/LockControls';

export default function StockReceipt() {
  const { notify } = useNotification();
  const { brandName } = useParams();
  const { user } = useAuth();

  const [date, setDate]                         = useState(getIndiaDate());
  const [collapsedCategories, setCollapsedCategories] = useState({});
  const [search, setSearch]                     = useState('');

  const { activeBrand, brandsLoading } = useActiveBrand({ brandName, notify });

  const routeList = useRouteList({ activeBrand, date });

  const { routes, routesFor, activeRouteIdx } = routeList;

  const COL_COUNT  = 5;
  const activeRoute = routes[activeRouteIdx] ?? null;
  const activeColor = ROUTE_COLORS[activeRouteIdx % ROUTE_COLORS.length];
  const hasRoutes   = routes.length > 0;

  const stockLock = useStockLock({ activeBrand, date, user, notify });
  const {
    isTooFar,
    lockKey,
    setConfirmSubmit,
    lockLoaded,
    locked,
  } = stockLock;

  const { setLedger, balance } = useBrandBalance({ lockKey, activeBrand, date, notify });

  const stockEntries = useStockEntries({ activeBrand, notify, date, setCollapsedCategories });
  const {
    categories,
    loading,
    setData,
    products,
    routeQty,
    savedRouteIds,
    dirtyRouteIds,
    getEffectiveQty,
  } = stockEntries;

  // Submitting locks the page, so typed-but-unsaved quantities would be lost.
  const requestSubmit = () => {
    const unsaved = routes.find(r => dirtyRouteIds.has(r.id));
    if (unsaved) { notify(`Save Route ${unsaved.routeNumber} before submitting.`, 'warning'); return; }
    setConfirmSubmit(true);
  };

  const routesPending = Boolean(activeBrand) && routesFor !== activeBrand.id;
  // Nothing but the header and balance to show yet (e.g. the server is still waking up).
  const waiting = brandsLoading || routesPending || (hasRoutes && loading && products.length === 0);
  const canSubmit = !isTooFar && lockLoaded && !locked && savedRouteIds.size > 0;
  // Submitting locks every route, so the confirmation names the ones with nothing saved.
  const emptyRoutes = routes.filter(r => !savedRouteIds.has(r.id)).map(r => `Route ${r.routeNumber}`);
  const { getDisplayQty, getInputVal, setRouteQty } = useRouteQuantities({ activeRoute, routeQty, setData });

  const rowNavigation = useRowNavigation({ search, products, categories, setCollapsedCategories });

  const stockSave = useStockSave({
    activeRoute,
    notify,
    products,
    getInputVal,
    savedRouteIds,
    activeBrand,
    date,
    setData,
    setLedger,
    lockKey,
  });
  const { saving } = stockSave;

  const {
    totalAmount,
    liveDepositValue,
    displayTotalUnits,
    displayTotalAmount,
    displayTotalCrates,
    crateLabel,
    routeSummary,
    isOwing,
  } = useStockTotals({
    products,
    getEffectiveQty,
    activeBrand,
    date,
    categories,
    getDisplayQty,
    routes,
    routeQty,
    balance,
  });

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="bg-slate-100 pb-6">

      {/* Saving overlay */}
      <LoadingOverlay open={saving} message="Saving receipt…" />

      {/* Page header */}
      <ReceiptHeader activeBrand={activeBrand} date={date} setDate={setDate} />

      <LockControls stockLock={stockLock} emptyRoutes={emptyRoutes} />

      {/* ── Balance card (full width) ── */}
      <BalanceCard
        activeBrand={activeBrand}
        balance={balance}
        isOwing={isOwing}
        totalAmount={totalAmount}
        liveDepositValue={liveDepositValue}
      />

      {/* ── Controls bar (below balance) ── */}
      <RouteControls
        routeList={routeList}
        stockLock={stockLock}
        stockEntries={stockEntries}
        rowNavigation={rowNavigation}
        stockSave={stockSave}
        hasRoutes={hasRoutes}
        routeSummary={routeSummary}
        search={search}
        setSearch={setSearch}
        activeRoute={activeRoute}
        displayTotalUnits={displayTotalUnits}
        canSubmit={canSubmit}
        requestSubmit={requestSubmit}
      />

      {waiting && <BrandedLoader />}

      <EmptyNotices
        routesPending={routesPending}
        activeBrand={activeBrand}
        hasRoutes={hasRoutes}
        loading={loading}
        products={products}
      />

      {/* ── Table ── */}
      {hasRoutes && products.length > 0 && (
        <ReceiptTable
          stockLock={stockLock}
          stockEntries={stockEntries}
          rowNavigation={rowNavigation}
          activeRoute={activeRoute}
          COL_COUNT={COL_COUNT}
          setCollapsedCategories={setCollapsedCategories}
          getDisplayQty={getDisplayQty}
          getInputVal={getInputVal}
          setRouteQty={setRouteQty}
          activeColor={activeColor}
          collapsedCategories={collapsedCategories}
          displayTotalUnits={displayTotalUnits}
          displayTotalCrates={displayTotalCrates}
          crateLabel={crateLabel}
          displayTotalAmount={displayTotalAmount}
        />
      )}

    </div>
  );
}
