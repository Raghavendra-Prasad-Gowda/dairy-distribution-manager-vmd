import { Search } from 'lucide-react';

export default function SalespeoplePicker({
  exceptionForm,
  salespeople,
  setExceptionForm,
  exSpSearch,
  setExSpSearch,
  filteredSp,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Salespeople ({exceptionForm.selectedSalesmen.size} selected)
        </label>
        {salespeople.length > 0 && (
          <button
            type="button"
            onClick={() => setExceptionForm(f => ({
              ...f,
              selectedSalesmen: f.selectedSalesmen.size === salespeople.length
                ? new Set()
                : new Set(salespeople.map(sp => sp.id)),
            }))}
            className="text-xs font-semibold text-violet-600 hover:text-violet-700"
          >
            {exceptionForm.selectedSalesmen.size === salespeople.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>
      <div className="relative mb-2">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search salespeople…"
          value={exSpSearch}
          onChange={e => setExSpSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400"
        />
      </div>
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 max-h-52 overflow-y-auto space-y-1">
        {filteredSp.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No salespeople found</p>
        ) : (
          filteredSp.map(sp => (
            <label key={sp.id} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1.5 rounded transition">
              <input
                type="checkbox"
                checked={exceptionForm.selectedSalesmen.has(sp.id)}
                onChange={() => setExceptionForm(f => {
                  const s = new Set(f.selectedSalesmen);
                  if (s.has(sp.id)) s.delete(sp.id); else s.add(sp.id);
                  return { ...f, selectedSalesmen: s };
                })}
                className="w-4 h-4 rounded border-slate-300 text-violet-600 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{sp.name}</p>
                {sp.route && <p className="text-xs text-slate-400 truncate">{sp.route}</p>}
              </div>
            </label>
          ))
        )}
      </div>
    </div>
  );
}
