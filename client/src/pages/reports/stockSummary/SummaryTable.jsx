import { PRODUCT_COL_MIN_WIDTH, getBrandColors } from '../../../utils/constants';
import React from 'react';
import RouteRows from './RouteRows';
import ProductRow from './ProductRow';
import BrandRow from './BrandRow';
import SummaryFooter from './SummaryFooter';
import SummaryHead from './SummaryHead';

export default function SummaryTable({
  productSummary,
  expanded,
  toggle,
  grandHasCrates,
  grandTotalCrates,
  grandTotalLiters,
  grandHasKgs,
  grandTotalKgs,
}) {
  return (
    <table className="min-w-full text-sm border-separate border-spacing-0">
      <SummaryHead />
      <tbody>
        {productSummary.map((brand, brandIndex) => {
          const productCount  = brand.categories.reduce((s, c) => s + c.products.length, 0);
          const multiCategory = brand.categories.length > 1;
          // Same per-brand color identity as Dairy Settings'
          // Brands list and Dispatch Stock Summary, instead
          // of a uniform slate.
          const colors = getBrandColors(brand.brandName, brandIndex);
          const brandCell = `sticky top-10 ${colors.header}`;
          return (
            <React.Fragment key={brand.brandName}>
              {/* Brand header — pinned just under the column
                  header (top-10 = the thead's h-10) so the
                  brand a row belongs to stays visible while
                  its products scroll past. The next brand's
                  row takes over the slot as it arrives.
                  Sticky goes on the cells, not the <tr>:
                  Safari does not honor position:sticky on a
                  table row, and a stuck cell leaves the row's
                  own background behind, so each cell repeats
                  colors.header. The pinned Product cell
                  outranks its siblings (z-[6] vs z-[5]) so it
                  stays on top when they scroll underneath it;
                  both outrank the z-[1] cells pinned in the
                  rows below, and both stay under the z-10
                  thead. */}
              <BrandRow
                colors={colors}
                brandCell={brandCell}
                brand={brand}
                productCount={productCount}
              />

              {brand.categories.map(cat => (
                <React.Fragment key={`${brand.brandName}::${cat.name}`}>
                  {/* Category sub-header — only when brand has multiple categories */}
                  {multiCategory && (
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <td
                        className="sticky left-0 z-[1] bg-slate-100 px-4 py-2 text-left text-xs font-bold text-slate-700"
                        style={{ minWidth: PRODUCT_COL_MIN_WIDTH }}
                      >
                        {cat.name}
                      </td>
                      <td colSpan={7} className="bg-slate-100" />
                    </tr>
                  )}

                  {/* Product rows */}
                  {cat.products.map((p, idx) => {
                    const expandKey  = `${brand.brandName}::${cat.name}::${p.productName}`;
                    const isOpen     = expanded.has(expandKey);
                    const multiRoute  = p.routes.length > 1;
                    const singleRoute = p.routes.length === 1 ? p.routes[0].routeNumber : null;

                    return (
                      <React.Fragment key={expandKey}>
                        {/* Product summary row */}
                        <ProductRow
                          multiRoute={multiRoute}
                          toggle={toggle}
                          expandKey={expandKey}
                          idx={idx}
                          isOpen={isOpen}
                          p={p}
                          singleRoute={singleRoute}
                        />

                        {/* Route sub-rows — shown only when expanded */}
                        {<RouteRows isOpen={isOpen} p={p} expandKey={expandKey} />}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
      </tbody>

      {/* Grand total footer */}
      <SummaryFooter
        grandHasCrates={grandHasCrates}
        grandTotalCrates={grandTotalCrates}
        productSummary={productSummary}
        grandTotalLiters={grandTotalLiters}
        grandHasKgs={grandHasKgs}
        grandTotalKgs={grandTotalKgs}
      />
    </table>
  );
}
