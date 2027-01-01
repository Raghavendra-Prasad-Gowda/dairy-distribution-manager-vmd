

export default function HistoryPager({
  history,
}) {
  return (
    history.totalPages > 1 && (
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-slate-50/60">
        <p className="text-xs text-slate-400">
          {(history.page - 1) * history.perPage + 1}–{Math.min(history.page * history.perPage, history.filteredPayments.length)} of {history.filteredPayments.length}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => history.setPage(p => Math.max(1, p - 1))}
            disabled={history.page === 1}
            className="px-2.5 py-1 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Prev
          </button>
          <span className="text-xs text-slate-500 font-medium px-1">{history.page} / {history.totalPages}</span>
          <button
            onClick={() => history.setPage(p => Math.min(history.totalPages, p + 1))}
            disabled={history.page === history.totalPages}
            className="px-2.5 py-1 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Next
          </button>
        </div>
      </div>
    )
  );
}
