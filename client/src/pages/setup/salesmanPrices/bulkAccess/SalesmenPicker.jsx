

export default function SalesmenPicker({
  bulkProductForm,
  salespeople,
  setBulkProductForm,
}) {
  return (
    <div className="bg-slate-50 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
          Select Salesmen ({bulkProductForm.selectedSalesmen.size})
        </span>
        <button
          onClick={() => {
            if (bulkProductForm.selectedSalesmen.size === salespeople.length) {
              setBulkProductForm(f => ({ ...f, selectedSalesmen: new Set() }));
            } else {
              setBulkProductForm(f => ({ ...f, selectedSalesmen: new Set(salespeople.map(sp => sp.id)) }));
            }
          }}
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
        >
          {bulkProductForm.selectedSalesmen.size === salespeople.length ? 'Deselect All' : 'Select All'}
        </button>
      </div>
      <div className="space-y-1 max-h-60 overflow-y-auto">
        {salespeople.length === 0 ? (
          <p className="text-sm text-slate-400">No salesmen available</p>
        ) : (
          salespeople.map(sp => (
            <label key={sp.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-2 rounded">
              <input
                type="checkbox"
                checked={bulkProductForm.selectedSalesmen.has(sp.id)}
                onChange={() => {
                  const updated = new Set(bulkProductForm.selectedSalesmen);
                  if (updated.has(sp.id)) {
                    updated.delete(sp.id);
                  } else {
                    updated.add(sp.id);
                  }
                  setBulkProductForm(f => ({ ...f, selectedSalesmen: updated }));
                }}
                className="w-4 h-4 rounded border-slate-300 text-emerald-600"
              />
              <span className="text-sm font-medium text-slate-700">{sp.name}</span>
            </label>
          ))
        )}
      </div>
    </div>
  );
}
