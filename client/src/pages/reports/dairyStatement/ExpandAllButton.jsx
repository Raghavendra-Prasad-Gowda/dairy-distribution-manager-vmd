import { ChevronDown, ChevronRight } from 'lucide-react';

export default function ExpandAllButton({ allExpanded, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition whitespace-nowrap flex-shrink-0"
    >
      {allExpanded
        ? <><ChevronRight size={13} /> Collapse All</>
        : <><ChevronDown  size={13} /> Expand All</>}
    </button>
  );
}
