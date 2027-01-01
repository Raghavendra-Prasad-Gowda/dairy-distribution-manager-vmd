import { AlertCircle, ChevronRight, ChevronDown } from 'lucide-react';
import React from 'react';
import { formatCrates } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

export default function DispatchTable({
  tableData,
  showZeroQty,
  setShowZeroQty,
  collapsedBrands,
  setCollapsedBrands,
  tableTotals,
}) {
  return (
    <div className="flex-1 min-h-0 p-3">
      {tableData.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center h-40 gap-2">
          <AlertCircle size={20} className="text-slate-300" />
          <p className="text-sm text-slate-400">No dispatch entry for this date</p>
          {!showZeroQty && (
            <button type="button" onClick={() => setShowZeroQty(true)} className="text-xs text-emerald-600 underline">
              Show all products
            </button>
          )}
        </div>
      ) : (
        <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-auto flex-1 table-pin">
            <table className="min-w-full">
              <thead className="sticky top-0 z-10">
                <tr>
                  <th className="bg-emerald-700 px-3 py-2.5 text-left text-xs font-bold text-white uppercase tracking-wider">Product</th>
                  <th className="bg-emerald-700 px-3 py-2.5 text-right text-xs font-bold text-white uppercase tracking-wider w-14">Qty</th>
                  <th className="bg-emerald-700 px-3 py-2.5 text-right text-xs font-bold text-white uppercase tracking-wider w-16">Crates</th>
                  <th className="bg-emerald-700 px-3 py-2.5 text-right text-xs font-bold text-white uppercase tracking-wider w-24">Rate</th>
                  <th className="bg-emerald-700 px-3 py-2.5 text-right text-xs font-bold text-white uppercase tracking-wider w-24">Total</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(brand => {
                  const isCollapsed = collapsedBrands[brand.brandId] ?? true;
                  return (
                    <React.Fragment key={brand.brandId}>
                      {/* Brand header — clickable, left aligned */}
                      <tr
                        className="cursor-pointer select-none hover:bg-slate-200 transition-colors"
                        onClick={() => setCollapsedBrands(prev => ({ ...prev, [brand.brandId]: !isCollapsed }))}
                      >
                        <td colSpan={5} className="bg-slate-100 border-t border-slate-200 px-3 py-2">
                          <div className="flex items-center gap-1.5">
                            {/* Stays put while the table scrolls sideways */}
                            <span className="sticky left-3 flex items-center gap-1.5">
                              {isCollapsed
                                ? <ChevronRight size={13} className="text-slate-400 flex-shrink-0" />
                                : <ChevronDown size={13} className="text-slate-400 flex-shrink-0" />}
                              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">{brand.brandName}</span>
                            </span>
                            {isCollapsed && brand.brandQtyTotal > 0 && (
                              <>
                                <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold tabular-nums ml-1">
                                  {brand.brandQtyTotal} units
                                </span>
                                {brand.brandCratesTotal > 0 && (
                                  <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold tabular-nums">
                                    {formatCrates(brand.brandCratesTotal)} crates
                                  </span>
                                )}
                                {brand.brandAmountTotal > 0 && (
                                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-semibold tabular-nums ml-auto">
                                    {formatCurrency(brand.brandAmountTotal)}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* Product rows — only when expanded */}
                      {!isCollapsed && brand.products.map(p => (
                        <tr key={p.productId} className="border-t border-slate-100 hover:bg-slate-50/60">
                          <td className="px-3 py-2.5 text-sm text-slate-700">{p.productName}</td>
                          <td className="px-3 py-2.5 text-right text-sm tabular-nums font-bold text-slate-800">
                            {p.qty > 0 ? p.qty : <span className="text-slate-300 font-normal">—</span>}
                          </td>
                          <td className="px-3 py-2.5 text-right text-sm tabular-nums text-slate-600">
                            {(p.crates != null && p.qty > 0) ? formatCrates(p.crates) : <span className="text-slate-300">—</span>}
                          </td>
                          <td className="px-3 py-2.5 text-right text-sm tabular-nums text-slate-500">
                            {(p.unitPrice != null && p.qty > 0) ? formatCurrency(p.unitPrice) : <span className="text-slate-300">—</span>}
                          </td>
                          <td className="px-3 py-2.5 text-right text-sm tabular-nums text-slate-700">
                            {p.amount > 0 ? formatCurrency(p.amount) : <span className="text-slate-300">—</span>}
                          </td>
                        </tr>
                      ))}

                      {/* Brand subtotal — only when expanded */}
                      {!isCollapsed && (
                        <tr className="bg-emerald-50 border-t-2 border-emerald-100">
                          <td className="bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-800">{brand.brandName} Total</td>
                          <td className="px-3 py-2.5 text-right text-sm font-bold text-emerald-700 tabular-nums">
                            {brand.brandQtyTotal > 0 ? brand.brandQtyTotal : '—'}
                          </td>
                          <td className="px-3 py-2.5 text-right text-sm font-bold text-emerald-700 tabular-nums">
                            {brand.brandCratesTotal > 0 ? formatCrates(brand.brandCratesTotal) : '—'}
                          </td>
                          <td className="px-3 py-2.5" />
                          <td className="px-3 py-2.5 text-right text-sm font-bold text-emerald-700 tabular-nums">
                            {brand.brandAmountTotal > 0 ? formatCurrency(brand.brandAmountTotal) : '—'}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
              <tfoot className="sticky bottom-0 z-10">
                <tr>
                  <td className="bg-slate-700 px-3 py-2.5 text-xs font-bold text-white uppercase tracking-wider border-t-2 border-slate-600">
                    Total
                  </td>
                  <td className="bg-slate-700 px-3 py-2.5 text-right border-t-2 border-slate-600 whitespace-nowrap">
                    {tableTotals.qty > 0
                      ? <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold tabular-nums">{tableTotals.qty} units</span>
                      : <span className="text-sm font-bold text-emerald-300">—</span>}
                  </td>
                  <td className="bg-slate-700 px-3 py-2.5 text-right border-t-2 border-slate-600 whitespace-nowrap">
                    {tableTotals.crates > 0
                      ? <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold tabular-nums">{formatCrates(tableTotals.crates)} crates</span>
                      : <span className="text-sm font-bold text-amber-300">—</span>}
                  </td>
                  <td className="bg-slate-700 px-3 py-2.5 border-t-2 border-slate-600" />
                  <td className="bg-slate-700 px-3 py-2.5 text-right text-sm font-bold text-white tabular-nums border-t-2 border-slate-600 whitespace-nowrap">
                    {tableTotals.amount > 0 ? formatCurrency(tableTotals.amount) : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
