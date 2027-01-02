import { ChevronDown, ChevronRight } from 'lucide-react';

export default function StatementCardHeader({ dayCount, canExpand, allExpanded, onToggleAll }) {
  return (
    <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-white">Account Statement</h2>
        <p className="text-xs text-slate-400">
          {dayCount} day{dayCount !== 1 ? 's' : ''} · tap a row to see receipt &amp; payment details
        </p>
      </div>
      {canExpand && (
        <button
          onClick={onToggleAll}
          className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition whitespace-nowrap flex-shrink-0"
        >
          {allExpanded
            ? <><ChevronRight size={13} /> Collapse All</>
            : <><ChevronDown  size={13} /> Expand All</>}
        </button>
      )}
    </div>
  );
}
