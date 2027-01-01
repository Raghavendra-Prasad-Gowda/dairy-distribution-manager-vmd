

export default function ProductsPicker({
  bulkProductForm,
  setBulkProductForm,
  listedIds,
  allListedSelected,
  bulkProductSearch,
  setBulkProductSearch,
  globalProducts,
  filteredProducts,
}) {
  return (
    <div className="bg-slate-50 rounded-lg p-4 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
          Select Products ({bulkProductForm.selectedProducts.size})
        </span>
        <button
          onClick={() => {
            setBulkProductForm(f => {
              const selected = new Set(f.selectedProducts);
              listedIds.forEach(id => (allListedSelected ? selected.delete(id) : selected.add(id)));
              return { ...f, selectedProducts: selected };
            });
          }}
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
        >
          {allListedSelected ? 'Deselect All' : 'Select All'}
        </button>
      </div>
      <input
        type="text"
        placeholder="Search products..."
        value={bulkProductSearch}
        onChange={e => setBulkProductSearch(e.target.value)}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
      <div className="flex-1 overflow-y-auto space-y-1 min-h-0">
        {globalProducts.length === 0 ? (
          <p className="text-sm text-slate-400">No products available</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-sm text-slate-400">No products found</p>
        ) : (
          <div className="space-y-0.5">
            {filteredProducts.map(prod => (
              <label key={prod.productId} className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded">
                <input
                  type="checkbox"
                  checked={bulkProductForm.selectedProducts.has(prod.productId)}
                  onChange={() => {
                    const updated = new Set(bulkProductForm.selectedProducts);
                    if (updated.has(prod.productId)) {
                      updated.delete(prod.productId);
                    } else {
                      updated.add(prod.productId);
                    }
                    setBulkProductForm(f => ({ ...f, selectedProducts: updated }));
                  }}
                  className="w-4 h-4 rounded border-slate-300 text-emerald-600"
                />
                <span className="text-sm text-slate-700">{prod.productName}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
