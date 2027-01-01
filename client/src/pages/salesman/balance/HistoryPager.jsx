import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function HistoryPager({
  pagination,
  setPagination,
}) {
  return (
    pagination.pages > 1 && (
      <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <button
          onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
          disabled={pagination.page === 1}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <span className="text-xs font-semibold text-slate-600">
          {pagination.page} / {pagination.pages}
        </span>
        <button
          onClick={() => setPagination(p => ({ ...p, page: Math.min(p.pages, p.page + 1) }))}
          disabled={pagination.page === pagination.pages}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    )
  );
}
