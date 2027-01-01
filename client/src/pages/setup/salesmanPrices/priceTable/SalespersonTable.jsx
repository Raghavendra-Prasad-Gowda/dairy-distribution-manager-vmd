import BrandedLoader from '../../../../components/ui/BrandedLoader';
import React from 'react';
import SalespersonRow from './SalespersonRow';

export default function SalespersonTable({
  isGlobal,
  loading,
  colSpan,
  pageGroups,
  search,
  dirtyToggles,
  fmt,
  openPriceEdit,
  handleToggle,
}) {
  return (
    !isGlobal && (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="table-scroll table-pin">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-emerald-700 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Product</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-200 uppercase tracking-wider w-28">Dairy Cost</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-200 uppercase tracking-wider w-28">Dairy Selling</th>
              <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase tracking-wider w-32">Selling Price</th>
              <th className="px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-32">Prices From</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-emerald-200 uppercase tracking-wider w-32">Effective Price</th>
              <th className="px-4 py-3 text-right text-xs font-bold text-amber-200 uppercase tracking-wider w-28">Upcoming</th>
              <th className="px-4 py-3 text-center text-xs font-bold text-amber-200 uppercase tracking-wider w-32">From</th>
              <th className="px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-20">Edit</th>
              <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-24">Access</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={colSpan}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
            ) : pageGroups.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="py-12 text-center text-slate-400 text-sm">
                  {search ? 'No products match your search.' : 'No products for this brand'}
                </td>
              </tr>
            ) : (
              pageGroups.map(([category, items]) => (
                <React.Fragment key={category}>
                  <tr className="cat-row bg-slate-100 border-l-4 border-emerald-500">
                    <td colSpan={colSpan} className="px-6 py-2 text-left text-xs font-bold text-slate-600 uppercase tracking-widest">
                      <span className="sticky left-6 inline-block">{category}</span>
                    </td>
                  </tr>
                  {items.map(p => {
                    // Per-person row
                    const hasPrice      = p.sellingPrice !== null;
                    const isToggleDirty = dirtyToggles[p.productId] !== undefined;
                    return (
                      <SalespersonRow
                        p={p}
                        isToggleDirty={isToggleDirty}
                        hasPrice={hasPrice}
                        fmt={fmt}
                        openPriceEdit={openPriceEdit}
                        handleToggle={handleToggle}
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
