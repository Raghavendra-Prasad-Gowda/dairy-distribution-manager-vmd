import { Search, X } from 'lucide-react';

export default function EntryToolbar({
  products,
  search,
  setSearch,
  handleExpandAll,
  handleCollapseAll,
}) {
  return (
    products.length > 0 && (
      <div className="mx-3 mt-3 space-y-2">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search product, category or brand…"
            className="w-full pl-10 pr-9 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-300 shadow-sm"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExpandAll}
            className="flex-1 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 active:bg-slate-50 transition"
          >
            Expand All
          </button>
          <button
            onClick={handleCollapseAll}
            className="flex-1 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 active:bg-slate-50 transition"
          >
            Collapse All
          </button>
        </div>
      </div>
    )
  );
}
