import { Lock } from 'lucide-react';

const PILL = 'text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0';

function statusOf(row, lockedWithoutEntry) {
  if (!row.dispatchId) {
    return lockedWithoutEntry ? { tone: 'text-slate-500 bg-slate-100', label: 'No entry — locked', locked: true } : null;
  }
  if (row.isLocked) return { tone: 'text-slate-500 bg-slate-100', label: 'Locked', locked: true };
  if (row.isSubmitted) return { tone: 'text-emerald-600 bg-emerald-50', label: 'Submitted', locked: true };
  return { tone: 'text-amber-600 bg-amber-50', label: 'Draft', locked: false };
}

export default function EntryStatus({ row, lockedWithoutEntry }) {
  const status = statusOf(row, lockedWithoutEntry);
  if (!status) return null;
  if (!status.locked) return <span className={`${PILL} ${status.tone}`}>{status.label}</span>;
  return (
    <span className={`flex items-center gap-1 ${PILL} ${status.tone}`}>
      <Lock size={9} /> {status.label}
    </span>
  );
}
