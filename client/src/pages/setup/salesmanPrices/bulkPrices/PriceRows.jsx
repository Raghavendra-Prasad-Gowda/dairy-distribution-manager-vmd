import { X } from 'lucide-react';

export default function PriceRows({
  bulkUpdateForm,
  setBulkUpdateForm,
  removeProductFromUpdate,
}) {
  return (
    bulkUpdateForm.productPrices.length > 0 && (
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Selected Products ({bulkUpdateForm.productPrices.length})
        </label>
        <div className="bg-white border border-slate-200 rounded-lg table-scroll">
          <table className="w-full text-sm">
            <thead className="bg-emerald-700 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold text-white whitespace-nowrap">Product</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-white whitespace-nowrap">Dairy Cost</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-white whitespace-nowrap">Dairy Selling</th>
                <th className="px-3 py-2 text-right text-xs font-semibold text-emerald-600 whitespace-nowrap">Salesman Price (₹)</th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-white w-10 whitespace-nowrap">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bulkUpdateForm.productPrices.map((p, idx) => {
                const salespersonVal = parseFloat(p.salespersonSellingPrice);
                const salespersonInvalid = p.salespersonSellingPrice !== '' && !(salespersonVal >= 0);
                return (
                  <tr key={idx} className={salespersonInvalid ? 'bg-red-50/50' : ''}>
                    <td className="px-3 py-2.5 min-w-max">
                      <div className="font-medium text-slate-700">{p.productName}</div>
                      {p.category && <div className="text-xs text-slate-500">{p.category}</div>}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums text-xs whitespace-nowrap">
                      ₹{Number(p.dairyCostPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-600 tabular-nums text-xs whitespace-nowrap">
                      ₹{Number(p.dairySellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-3 py-2.5 min-w-fit">
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
                        <input
                          type="number"
                          step="0.0001"
                          min="0"
                          value={p.salespersonSellingPrice}
                          onChange={e => {
                            const updated = [...bulkUpdateForm.productPrices];
                            updated[idx].salespersonSellingPrice = e.target.value;
                            setBulkUpdateForm(prev => ({ ...prev, productPrices: updated }));
                          }}
                          placeholder="0.00"
                          className={`w-28 pl-6 pr-2 py-1.5 text-xs text-right font-semibold tabular-nums border rounded focus:outline-none focus:ring-2 focus:border-transparent ${
                            salespersonInvalid
                              ? 'border-red-300 bg-red-50 focus:ring-red-400'
                              : 'border-slate-200 focus:ring-emerald-400'
                          }`}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeProductFromUpdate(idx)}
                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                        title="Remove"
                      >
                        <X size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    )
  );
}
