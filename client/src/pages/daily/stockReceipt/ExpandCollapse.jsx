import { ChevronsUpDown, ChevronsDownUp } from 'lucide-react';

const BUTTON = 'flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:border-emerald-300 hover:text-emerald-700 transition whitespace-nowrap';

export default function ExpandCollapse({ expandAll, collapseAll }) {
  return (
    <>
      <button onClick={expandAll} className={BUTTON}>
        <ChevronsUpDown size={12} /> Expand
      </button>
      <button onClick={collapseAll} className={BUTTON}>
        <ChevronsDownUp size={12} /> Collapse
      </button>
    </>
  );
}
