import React from 'react';
import ProductTableRow from './ProductTableRow';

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
                <ProductTableRow
                  key={p.id}
                  p={p}
                  toggleShowInReceipt={toggleShowInReceipt}
                  openEdit={openEdit}
                  confirmArchive={confirmArchive}
                />
              ))}
            </React.Fragment>
          ))
        )}
      </tbody>
    </table>
  );
}
