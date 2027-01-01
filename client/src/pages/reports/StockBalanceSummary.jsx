import React, { useState } from 'react';
import { AlertCircle, Warehouse } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import BrandedLoader from '../../components/ui/BrandedLoader';
import DateSelector from '../../components/DateSelector';
import { getIndiaDate } from '../../utils/dateUtils';
import NotDispatchedModal from './NotDispatchedModal';
import useBalanceData from './stockBalance/useBalanceData';
import useBalanceColumns from './stockBalance/useBalanceColumns';
import useLeftovers from './stockBalance/useLeftovers';
import useBalanceTotals from './stockBalance/useBalanceTotals';
import BalanceTable from './stockBalance/BalanceTable';
import SummaryChips from './stockBalance/SummaryChips';

export default function StockBalanceSummary() {
  const [date, setDate]                     = useState(getIndiaDate());
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [showEmptyProducts, setShowEmptyProducts] = useState(false);
  // The leftover chip opens a detail dialog rather than filtering the table:
  // narrowing the columns still left the reader decoding a wide grid to work
  // out what was actually left over. The dialog names the products outright.
  const [leftoverOpen, setLeftoverOpen] = useState(false);

  const { loading, error, availData, dispatchData, brands, activeBrandId, products } = useBalanceData({ date, selectedBrandId });

  const { spRows, colTotals, visibleProducts, visibleColTotals } = useBalanceColumns({ dispatchData, products, availData, activeBrandId, showEmptyProducts });

  const { leftoverItems, shortProducts, shortValue } = useLeftovers({ availData, activeBrandId, colTotals, products });

  const { categoryGroups, crateData, grandTotals } = useBalanceTotals({ visibleProducts, visibleColTotals, colTotals });

  const remColor = (v) => v > 0 ? 'text-emerald-300' : v < 0 ? 'text-red-300' : 'text-slate-400';
  const remBg    = (v) => v > 0 ? 'bg-emerald-800'   : v < 0 ? 'bg-red-900'   : 'bg-slate-700';

  const hasData = !loading && spRows.length > 0;

  return (
    <div className="flex flex-col h-full bg-slate-100">

      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <Warehouse size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Stock Balance</h1>
            <p className="text-emerald-300 text-xs">Received vs dispatched for the day</p>
          </div>
        </div>
        <DateSelector date={date} onChange={setDate} dark />
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-50 border-b border-red-200 text-red-700 px-4 py-2.5 text-sm flex-shrink-0">
          <AlertCircle size={14} className="flex-shrink-0" /> {error}
        </div>
      )}

      {/* Brand strip */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex-shrink-0">
        <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={setSelectedBrandId} />
      </div>

      {loading ? (
        <div className="flex-1"><BrandedLoader /></div>
      ) : !hasData ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-400">
          <AlertCircle size={22} className="text-slate-300" />
          <p className="text-sm">No dispatch data for this date</p>
        </div>
      ) : (
        <div className="flex flex-col flex-1 min-h-0">

          {/* Summary chips */}
          <SummaryChips
            grandTotals={grandTotals}
            shortProducts={shortProducts}
            setLeftoverOpen={setLeftoverOpen}
            shortValue={shortValue}
            showEmptyProducts={showEmptyProducts}
            visibleProducts={visibleProducts}
            products={products}
            setShowEmptyProducts={setShowEmptyProducts}
          />

          {visibleProducts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-400">
              <AlertCircle size={22} className="text-slate-300" />
              <p className="text-sm">No products with activity for this date</p>
              <button type="button" onClick={() => setShowEmptyProducts(true)} className="text-xs text-emerald-600 underline">
                Show all products
              </button>
            </div>
          ) : (
          <div className="flex-1 min-h-0 px-4 pb-4">
            <div className="h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Single overflow:auto container so sticky top + sticky left both work */}
              <div className="h-full overflow-auto">
                <BalanceTable
                  visibleProducts={visibleProducts}
                  categoryGroups={categoryGroups}
                  spRows={spRows}
                  visibleColTotals={visibleColTotals}
                  grandTotals={grandTotals}
                  remBg={remBg}
                  remColor={remColor}
                  crateData={crateData}
                />
              </div>
            </div>
          </div>
          )}
        </div>
      )}

      <NotDispatchedModal
        open={leftoverOpen}
        onClose={() => setLeftoverOpen(false)}
        brandName={brands.find(b => b.id === activeBrandId)?.name ?? ''}
        date={date}
        items={leftoverItems}
      />
    </div>
  );
}
