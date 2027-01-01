import { Search } from 'lucide-react';

export default function ProductAdder({
  availableProducts,
  addProductToUpdate,
  bulkUpdateProductSearch,
  setBulkUpdateProductSearch,
  available,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Add Products</label>
        {availableProducts.length > 0 && (
          <button
            type="button"
            onClick={() => {
              for (const p of availableProducts) {
                addProductToUpdate(String(p.productId));
              }
            }}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition"
          >
            Select All
          </button>
        )}
      </div>
      <div className="relative mb-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search products to add…"
          value={bulkUpdateProductSearch}
          onChange={e => setBulkUpdateProductSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
        />
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded-lg max-h-48 overflow-y-auto">
        {available.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-slate-400">
            {bulkUpdateProductSearch ? 'No products found' : 'No enabled products or all added'}
          </div>
        ) : (
          available.map(p => (
            <button
              key={p.productId}
              type="button"
              onClick={() => addProductToUpdate(String(p.productId))}
              className="w-full text-left px-3 py-2.5 text-sm border-b border-slate-100 hover:bg-emerald-50 transition"
            >
              <div className="font-medium text-slate-900">{p.productName}</div>
              {p.category && <div className="text-xs text-slate-500 uppercase tracking-wide">{p.category}</div>}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
