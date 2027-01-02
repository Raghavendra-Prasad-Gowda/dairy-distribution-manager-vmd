import React, { useState } from 'react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { getIndiaDate } from '../../utils/dateUtils';
import { useAuth } from '../../context/AuthContext';

import useDaySheet from './dispatchSheet/useDaySheet';
import useOpenForEntry from './dispatchSheet/useOpenForEntry';
import useDayFinalizing from './dispatchSheet/useDayFinalizing';
import useLockToggle from './dispatchSheet/useLockToggle';
import useSheetView from './dispatchSheet/useSheetView';
import DayBanners from './dispatchSheet/DayBanners';
import SalespersonList from './dispatchSheet/SalespersonList';
import SheetToolbar from './dispatchSheet/SheetToolbar';
import DispatchTable from './dispatchSheet/DispatchTable';
import SheetDialogs from './dispatchSheet/SheetDialogs';
import SheetHeader from './dispatchSheet/SheetHeader';
import GrandTotalBar from './dispatchSheet/GrandTotalBar';

export default function DailyDispatchSummary() {
  const { user } = useAuth();
  const isDispatcher = user?.role === 'dispatcher';

  const [date, setDate]                       = useState(getIndiaDate());
  const [selectedSpId, setSelectedSpId]       = useState(null);
  const [search, setSearch]                   = useState('');
  const [showZeroQty, setShowZeroQty]         = useState(false);
  const [collapsedBrands, setCollapsedBrands] = useState({});

  const daySheet = useDaySheet({ date, setSelectedSpId, setCollapsedBrands, user, isDispatcher });
  const { data, loading, error, fetchData, isToday, isCurrentData, dayFinalized, isAccountant } = daySheet;

  const openForEntry = useOpenForEntry({ date, fetchData, setSelectedSpId, setCollapsedBrands });
  const { openLoading, setOpenConfirm } = openForEntry;

  const dayFinalizing = useDayFinalizing({ fetchData });
  const { finalizeLoading, setFinalizeConfirm, unfinalizeLoading, setUnfinalizeConfirm } = dayFinalizing;

  const sheetView = useSheetView({ data, search, selectedSpId, showZeroQty, setCollapsedBrands });
  const { filteredRows, selectedRow, tableData, tableTotals, activeCount, grandTotalAll } = sheetView;

  const selectSalesperson = (id) => { setSelectedSpId(id); setCollapsedBrands({}); };

  const lockToggle = useLockToggle({ fetchData });
  const { lockLoading, handleLockToggle } = lockToggle;

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ── */}
      <SheetHeader
        data={data}
        loading={loading}
        activeCount={activeCount}
        grandTotalAll={grandTotalAll}
        date={date}
        setDate={setDate}
        setSelectedSpId={setSelectedSpId}
        setCollapsedBrands={setCollapsedBrands}
      />

      <DayBanners
        isDispatcher={isDispatcher}
        isToday={isToday}
        dayFinalized={dayFinalized}
        finalizeLoading={finalizeLoading}
        isCurrentData={isCurrentData}
        setFinalizeConfirm={setFinalizeConfirm}
        isAccountant={isAccountant}
        setUnfinalizeConfirm={setUnfinalizeConfirm}
        unfinalizeLoading={unfinalizeLoading}
        error={error}
      />

      {/* ── Two-panel body ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── LEFT PANEL — always visible ── */}
        <SalespersonList
          search={search}
          setSearch={setSearch}
          loading={loading}
          filteredRows={filteredRows}
          selectedSpId={selectedSpId}
          selectSalesperson={selectSalesperson}
        />

        {/* ── RIGHT PANEL ── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">

          {loading ? (
            <div className="flex-1"><BrandedLoader /></div>
          ) : !data || !selectedRow ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
              {data ? 'Select a salesperson' : null}
            </div>
          ) : (
            <div className="flex flex-col flex-1 min-h-0">

              {/* Sub-header: name + lock/unlock + expand/collapse + toggle */}
              <SheetToolbar
                sheetView={sheetView}
                daySheet={daySheet}
                setShowZeroQty={setShowZeroQty}
                showZeroQty={showZeroQty}
                lockLoading={lockLoading}
                handleLockToggle={handleLockToggle}
                isDispatcher={isDispatcher}
                openLoading={openLoading}
                setOpenConfirm={setOpenConfirm}
              />

              {/* Table area */}
              <DispatchTable
                tableData={tableData}
                showZeroQty={showZeroQty}
                setShowZeroQty={setShowZeroQty}
                collapsedBrands={collapsedBrands}
                setCollapsedBrands={setCollapsedBrands}
                tableTotals={tableTotals}
              />

              {/* Grand total bar */}
              <GrandTotalBar selectedRow={selectedRow} tableTotals={tableTotals} />

            </div>
          )}
        </div>
      </div>

      {/* ── Branded action overlays — day-level actions only (per-salesperson ──
           lock/unlock and open-for-entry use the Button's built-in loading     ──
           spinner instead; BrandedLoader is for significant, page-blocking ops) */}
      <SheetDialogs
        dayFinalizing={dayFinalizing}
        lockToggle={lockToggle}
        openForEntry={openForEntry}
      />

    </div>
  );
}
