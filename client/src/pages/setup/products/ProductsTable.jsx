import React from 'react';
import { fmtPriceDate } from './form';
import { Edit2, Archive } from 'lucide-react';

export default function ProductsTable({
  pageGroups,
  search,
  activeBrand,
  toggleShowInReceipt,
  openEdit,
  confirmArchive,
}) {
  return (
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-emerald-700 sticky top-0 z-10">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Product</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Category</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Unit</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Container</th>
          <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase tracking-wider min-w-[9rem]">Cost Price</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider min-w-[7rem]">Cost From</th>
          <th className="px-4 py-3 text-right text-xs font-bold text-amber-200 uppercase tracking-wider min-w-[8rem]">Upcoming Cost</th>
          <th className="px-4 py-3 text-center text-xs font-bold text-amber-200 uppercase tracking-wider min-w-[7rem]">Cost From</th>
          <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase tracking-wider min-w-[9rem]">Sell Price</th>
          <th className="px-4 py-3 text-right text-xs font-bold text-amber-200 uppercase tracking-wider min-w-[8rem]">Upcoming Sell</th>
          <th className="px-4 py-3 text-center text-xs font-bold text-amber-200 uppercase tracking-wider min-w-[7rem]">Sell From</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Show in Receipt</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-24">Actions</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-slate-100">
        {pageGroups.length === 0 ? (
          <tr>
            <td colSpan={13} className="px-6 py-14 text-center text-slate-400 text-sm">
              {search ? 'No products match your search.' : `No products yet for ${activeBrand?.name}. Click Add Product.`}
            </td>
          </tr>
        ) : (
          pageGroups.map(([category, items]) => (
            <React.Fragment key={category}>
              <tr className="cat-row bg-slate-100 border-l-4 border-emerald-500">
                <td colSpan={13} className="px-6 py-2 text-xs font-bold text-slate-600 uppercase tracking-widest">
                  <span className="sticky left-6 inline-block">{category}</span>
                </td>
              </tr>
              {items.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-semibold text-slate-800">{p.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 text-center">{p.category || '—'}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 text-center">
                    {p.unitType === 'ml' ? `${p.unitSize ?? '?'} ml` : p.unitType === 'gram' ? `${p.unitSize ?? '?'} g` : 'piece'}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 text-center">
                    {p.containerType && p.unitsPerContainer
                      ? <span className="inline-flex items-center gap-1"><span className="font-semibold text-slate-700">{p.unitsPerContainer}</span><span className="text-slate-400">/ {p.containerType}</span></span>
                      : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-6 py-4 text-right tabular-nums">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-sm font-semibold text-slate-800">₹{Number(p.costPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                      {(() => { const f = fmtPriceDate(p.costPrices?.[0]?.createdAt); return f
                        ? <div className="inline-flex flex-col items-center px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200">
                            <span className="text-amber-700 text-[10px] font-bold leading-tight whitespace-nowrap">{f.date}</span>
                            <span className="text-amber-500 text-[9px] leading-tight whitespace-nowrap">{f.time}</span>
                          </div>
                        : null; })()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-center tabular-nums">
                    {p.costPrices?.[0]?.effectiveFrom
                      ? <span className="text-amber-700 font-semibold">{new Date(p.costPrices[0].effectiveFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums">
                    {p.upcomingCostPrice != null
                      ? <span className="text-sm font-semibold text-amber-700">₹{Number(p.upcomingCostPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                      : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-4 text-xs text-center tabular-nums">
                    {p.upcomingCostPriceFrom
                      ? <span className="text-amber-700 font-semibold">{new Date(p.upcomingCostPriceFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-6 py-4 text-right tabular-nums">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-sm font-semibold text-slate-800">₹{Number(p.sellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                      {(() => { const f = fmtPriceDate(p.sellingPrices?.[0]?.createdAt); return f
                        ? <div className="inline-flex flex-col items-center px-2.5 py-1.5 rounded-lg bg-violet-50 border border-violet-200">
                            <span className="text-violet-700 text-[10px] font-bold leading-tight whitespace-nowrap">{f.date}</span>
                            <span className="text-violet-400 text-[9px] leading-tight whitespace-nowrap">{f.time}</span>
                          </div>
                        : null; })()}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right tabular-nums">
                    {p.upcomingSellingPrice != null
                      ? <span className="text-sm font-semibold text-amber-700">₹{Number(p.upcomingSellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                      : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-4 text-xs text-center tabular-nums">
                    {p.upcomingSellingPriceFrom
                      ? <span className="text-amber-700 font-semibold">{new Date(p.upcomingSellingPriceFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => toggleShowInReceipt(p)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${p.showInStockReceipt ? 'bg-emerald-500' : 'bg-slate-300'}`}
                      title={p.showInStockReceipt ? 'Hide from Stock Receipt' : 'Show in Stock Receipt'}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${p.showInStockReceipt ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button onClick={() => openEdit(p)} className="text-emerald-600 hover:text-emerald-800 transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => confirmArchive(p)} className="text-amber-500 hover:text-amber-700 transition-colors" title="Archive">
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </React.Fragment>
          ))
        )}
      </tbody>
    </table>
  );
}
