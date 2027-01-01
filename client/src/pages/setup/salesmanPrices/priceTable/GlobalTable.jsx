import BrandedLoader from '../../../../components/ui/BrandedLoader';
import React from 'react';
import GlobalRow from './GlobalRow';

export default function GlobalTable({
  isGlobal,
  loading,
  pageGroups,
  search,
  dirtyGlobal,
  dirtyGlobalPrices,
  fmt,
  handleGlobalPriceChange,
  handleGlobalToggle,
  handleClearCustomPrices,
  clearingProductId,
}) {
  return (
    isGlobal && (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="table-scroll table-pin">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-emerald-700 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Product</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-200 uppercase tracking-wider w-28">Dairy Cost</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-200 uppercase tracking-wider w-28">Dairy Selling</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-200 uppercase tracking-wider w-32">Default Price</th>
              <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-24">Global</th>
              <th className="px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-28">Clear Prices</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
            ) : pageGroups.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                  {search ? 'No products match your search.' : 'No products for this brand'}
                </td>
              </tr>
            ) : (
              pageGroups.map(([category, items]) => (
                <React.Fragment key={category}>
                  <tr className="cat-row bg-slate-100 border-l-4 border-emerald-500">
                    <td colSpan={6} className="px-6 py-2 text-left text-xs font-bold text-slate-600 uppercase tracking-widest">
                      <span className="sticky left-6 inline-block">{category}</span>
                    </td>
                  </tr>
                  {items.map(p => {
                    const isDirty = dirtyGlobal[p.productId] !== undefined || dirtyGlobalPrices[p.productId] !== undefined;
                    const priceValue = dirtyGlobalPrices[p.productId] !== undefined ? dirtyGlobalPrices[p.productId] : p.salespersonDefaultPrice;
                    const isEnabled = p.salespersonEnabled;
                    const priceInvalid = isEnabled && (!priceValue || priceValue <= 0);

                    return (
                      <GlobalRow
                        p={p}
                        priceInvalid={priceInvalid}
                        isEnabled={isEnabled}
                        isDirty={isDirty}
                        fmt={fmt}
                        priceValue={priceValue}
                        handleGlobalPriceChange={handleGlobalPriceChange}
                        handleGlobalToggle={handleGlobalToggle}
                        handleClearCustomPrices={handleClearCustomPrices}
                        clearingProductId={clearingProductId}
                      />
                    );
                  })}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
    )
  );
}
