import BrandedLoader from '../../../components/ui/BrandedLoader';
import { AlertCircle } from 'lucide-react';
import { categoriesOf, totalsFor } from './totals';
import { Fragment } from 'react';
import { BrandHeader, CategoryHeader } from './headers';
import ProductRow from './ProductRow';
import { formatLitres, formatKg } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

export default function ProductList({ dispatchEntry, entryTotals, collapsedBrands, setCollapsedBrands, collapsedCats, setCollapsedCats, handleDecrement, isLocked, inputsRef, handleKeyDown, handleIncrement }) {
  const { loading, products, qty, setQty } = dispatchEntry;
  const { hierarchy, brandTotals, filledCount, totalUnits, grandTotal } = entryTotals;
  return (
    loading ? (
      <BrandedLoader />
    ) : products.length === 0 ? (
      <div className="mx-3 mt-3 bg-white rounded-2xl border border-amber-200 px-5 py-8 flex items-start gap-3">
        <AlertCircle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-slate-800">No products enabled for your account</p>
          <p className="text-xs text-slate-500 mt-1">Ask your admin to enable products in the salesperson setup.</p>
        </div>
      </div>
    ) : hierarchy.length === 0 ? (
      <div className="mx-3 mt-3 bg-white rounded-2xl border border-slate-200 px-5 py-8 text-center text-slate-400 text-sm">
        No products match your search.
      </div>
    ) : (
      <div className="mx-3 mt-3 mb-2 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {hierarchy.map(brand => {
          const bt             = brandTotals.find(b => b.brandId === brand.brandId);
          const brandCollapsed = collapsedBrands[brand.brandId] ?? false;
          const catList = categoriesOf(brand);
          const brandUnits = totalsFor(catList.flatMap(c => c.products), qty).units;

          return (
            <Fragment key={brand.brandId}>
              <BrandHeader
                brand={brand}
                collapsed={brandCollapsed}
                totalValue={bt?.value ?? 0}
                totalCrates={bt?.crates ?? 0}
                crateLabel={bt?.crateLabel ?? 'Crate'}
                totalUnits={brandUnits}
                totalLitres={bt?.litres ?? 0}
                totalKg={bt?.kg ?? 0}
                onClick={() => setCollapsedBrands(prev => ({ ...prev, [brand.brandId]: !prev[brand.brandId] }))}
              />

              {!brandCollapsed && catList.map(cat => {
                const catKey    = `${brand.brandId}:${cat.name}`;
                const catCollapsed = collapsedCats[catKey] ?? false;
                const catTotals = totalsFor(cat.products, qty);

                return (
                  <Fragment key={catKey}>
                    <CategoryHeader
                      name={cat.name}
                      collapsed={catCollapsed}
                      totalUnits={catTotals.units}
                      totalAmount={catTotals.value}
                      totalCrates={catTotals.crates}
                      crateLabel={catTotals.crateLabel ?? 'Crate'}
                      onClick={() => setCollapsedCats(prev => ({ ...prev, [catKey]: !prev[catKey] }))}
                    />

                    {!catCollapsed && cat.products.map((p, pIdx) => {
                      return (
                        <ProductRow
                          key={p.productId}
                          p={p}
                          handleDecrement={handleDecrement}
                          isLocked={isLocked}
                          inputsRef={inputsRef}
                          setQty={setQty}
                          handleKeyDown={handleKeyDown}
                          handleIncrement={handleIncrement}
                          pIdx={pIdx}
                          cat={cat}
                          qty={qty}
                        />
                      );
                    })}
                  </Fragment>
                );
              })}
            </Fragment>
          );
        })}

        {/* Grand total footer */}
        {filledCount > 0 && (
          <div className="flex items-center justify-between bg-emerald-800 px-4 py-3.5">
            <div>
              <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Grand Total</p>
              <p className="text-xs text-emerald-400 mt-0.5">
                {filledCount} product{filledCount !== 1 ? 's' : ''} · {totalUnits} units
                {grandTotal.crates > 0 && (
                  <span className="font-bold"> · {Number.isInteger(grandTotal.crates) ? grandTotal.crates : grandTotal.crates.toFixed(2)} Crates</span>
                )}
                {grandTotal.litres > 0 && (
                  <span className="font-bold text-blue-300"> · {formatLitres(grandTotal.litres)}</span>
                )}
                {grandTotal.kg > 0 && (
                  <span className="font-bold text-blue-300"> · {formatKg(grandTotal.kg)}</span>
                )}
              </p>
            </div>
            <p className="text-xl font-extrabold text-amber-300 tabular-nums">{formatCurrency(grandTotal.value)}</p>
          </div>
        )}
      </div>
    )
  );
}
