import { Search, X } from 'lucide-react';
import Pagination from '../../../components/Pagination';
import SalespeopleTable from './SalespeopleTable';

export default function SalespeopleList({ salespersonList, openCredentials, confirmToggleActive, openDeleteConfirm }) {
  const { search, setSearch, currentPage, totalPages, startIdx, endIdx, totalFiltered, setCurrentPage, loading, paged } = salespersonList;
  return (
    <>
    {/* Search */}
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by name, route, phone or username…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-9 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            <X size={14} />
          </button>
        )}
      </div>
    </div>

    <Pagination
      currentPage={currentPage} totalPages={totalPages}
      startIndex={startIdx} endIndex={endIdx} total={totalFiltered}
      onPageChange={setCurrentPage}
    />

    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="table-scroll">
        <SalespeopleTable
          loading={loading}
          paged={paged}
          search={search}
          openCredentials={openCredentials}
          confirmToggleActive={confirmToggleActive}
          openDeleteConfirm={openDeleteConfirm}
        />
      </div>
    </div>
    </>
  );
}
