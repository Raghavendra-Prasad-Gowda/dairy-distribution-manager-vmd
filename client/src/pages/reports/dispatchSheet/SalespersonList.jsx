import { Search, X } from 'lucide-react';
import BrandedLoader from '../../../components/ui/BrandedLoader';
import SpRow from './SpRow';

export default function SalespersonList({
  search,
  setSearch,
  loading,
  filteredRows,
  selectedSpId,
  selectSalesperson,
}) {
  return (
    <aside className="flex flex-col w-[220px] flex-shrink-0 border-r border-slate-200 bg-white">

      {/* Search */}
      <div className="p-3 border-b border-slate-100 flex-shrink-0">
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search salesperson…"
            className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex-1"><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></div>
      ) : (
        <ul className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {filteredRows.length === 0 ? (
            <li className="px-3 py-6 text-center text-slate-400 text-xs">
              {search ? 'No results' : 'No data'}
            </li>
          ) : (
            filteredRows.map(row => <SpRow key={row.salespersonId} row={row} selectedSpId={selectedSpId} onSelect={selectSalesperson} />)
          )}
        </ul>
      )}
    </aside>
  );
}
