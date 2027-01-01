import React, { useMemo } from 'react';
import { AlertCircle, Package } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { useNotification } from '../../context/NotificationContext';
import { buildProductSummary, grandTotals } from './stockSummary/totals';
import useStockSummaryData from './stockSummary/useStockSummaryData';
import SummaryToolbar from './stockSummary/SummaryToolbar';
import SummaryTable from './stockSummary/SummaryTable';

export default function StockSummary({ shellActiveBrandId, inShell } = {}) {
  const { notify } = useNotification();
  const isShell = inShell || shellActiveBrandId != null;

  const {
    from,
    setFrom,
    to,
    setTo,
    expanded,
    setExpanded,
    routes,
    selectedRouteId,
    setSelectedRouteId,
    data,
    loading,
    error,
    toggle,
  } = useStockSummaryData({ shellActiveBrandId, notify });

  const productSummary = useMemo(() => buildProductSummary(data), [data]);

  const { grandTotalCrates, grandHasCrates, grandTotalLiters, grandTotalKgs, grandHasKgs } = grandTotals(productSummary);

  const expandableKeys = useMemo(() => {
    const keys = [];
    productSummary.forEach(brand =>
      brand.categories.forEach(cat =>
        cat.products.forEach(p => {
          if (p.routes.length > 1) keys.push(`${brand.brandName}::${cat.name}::${p.productName}`);
        })
      )
    );
    return keys;
  }, [productSummary]);
  const allExpanded = expandableKeys.length > 0 && expandableKeys.every(k => expanded.has(k));

  return (
    <div className="flex flex-col h-full">

      {!isShell && (
        <div className="flex items-center gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
          <Package size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Stock Summary</h1>
            <p className="text-emerald-300 text-xs">Stock received by product for any date range</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-4">

          {/* Filter + toolbar card */}
          <SummaryToolbar
            from={from}
            to={to}
            setFrom={setFrom}
            setExpanded={setExpanded}
            setTo={setTo}
            routes={routes}
            selectedRouteId={selectedRouteId}
            setSelectedRouteId={setSelectedRouteId}
            data={data}
            shellActiveBrandId={shellActiveBrandId}
            expandableKeys={expandableKeys}
            allExpanded={allExpanded}
          />

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              <AlertCircle size={15} className="flex-shrink-0" /> {error}
            </div>
          )}

          {loading ? (
            <BrandedLoader />
          ) : data ? (
            <div className="space-y-4">

              {/* Product summary table */}
              {productSummary.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center py-12 gap-2">
                  <AlertCircle size={22} className="text-slate-300" />
                  <p className="text-sm text-slate-400">No data for this period</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-700">
                    <h2 className="text-sm font-bold text-white">Period Summary</h2>
                    <p className="text-xs text-slate-400">
                      {data.rows.length} day{data.rows.length !== 1 ? 's' : ''} · stock received from dairy · tap a product to see route breakdown
                    </p>
                  </div>
                  {/* Single overflow:auto container so the sticky header row
                      and the pinned Product column both work. The Product
                      column stays put while Route and the numeric columns
                      scroll — same treatment Stock Balance Summary gives its
                      Salesperson column — so a row never loses its label. Each
                      first cell needs an opaque background of its own, and the
                      brand/grand-total rows split their old colSpan={2} cell
                      in two: a pinned cell spanning Product and Route would
                      cover Total Crates once scrolled. */}
                  <div className="overflow-auto max-h-[60vh]">
                    <SummaryTable
                      productSummary={productSummary}
                      expanded={expanded}
                      toggle={toggle}
                      grandHasCrates={grandHasCrates}
                      grandTotalCrates={grandTotalCrates}
                      grandTotalLiters={grandTotalLiters}
                      grandHasKgs={grandHasKgs}
                      grandTotalKgs={grandTotalKgs}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
