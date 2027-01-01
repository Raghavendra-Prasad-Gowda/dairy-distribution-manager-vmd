import { Search } from 'lucide-react';

export default function SalesmenPicker({
  bulkUpdateForm,
  salespeople,
  setBulkUpdateForm,
  bulkUpdateSalesmenSearch,
  setBulkUpdateSalesmenSearch,
  filteredSalesmen,
  handleBulkSalesmenToggle,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Apply to Salespeople ({bulkUpdateForm.selectedSalesmen.size} selected)
        </label>
        {salespeople.length > 0 && (
          <div className="flex items-center gap-2">
            {bulkUpdateForm.selectedSalesmen.size === salespeople.length ? (
              <button
                type="button"
                onClick={() => setBulkUpdateForm(f => ({ ...f, selectedSalesmen: new Set() }))}
                className="text-xs font-semibold text-slate-500 hover:text-slate-700 transition"
              >
                Deselect All
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setBulkUpdateForm(f => ({ ...f, selectedSalesmen: new Set(salespeople.map(sp => sp.id)) }))}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition"
              >
                Select All
              </button>
            )}
          </div>
        )}
      </div>
      <div className="relative mb-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search salespeople…"
          value={bulkUpdateSalesmenSearch}
          onChange={e => setBulkUpdateSalesmenSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
        />
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 max-h-64 overflow-y-auto space-y-2">
        {filteredSalesmen.length === 0 ? (
          <p className="text-xs text-slate-400">No salespeople found</p>
        ) : (
          filteredSalesmen.map(sp => (
            <label key={sp.id} className="flex items-center gap-2 cursor-pointer hover:bg-slate-100 p-1.5 rounded transition">
              <input
                type="checkbox"
                checked={bulkUpdateForm.selectedSalesmen.has(sp.id)}
                onChange={() => handleBulkSalesmenToggle(sp.id)}
                className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-700 truncate">{sp.name}</div>
                {sp.route && <div className="text-xs text-slate-500 truncate">{sp.route}</div>}
              </div>
            </label>
          ))
        )}
      </div>
    </div>
  );
}
