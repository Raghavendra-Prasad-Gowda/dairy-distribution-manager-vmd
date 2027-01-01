import { ShieldAlert } from 'lucide-react';
import { formatRemaining } from './lockout';

export default function LockoutNotice({
  remaining,
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
        <ShieldAlert size={28} className="text-red-500" />
      </div>
      <p className="text-sm font-bold text-slate-800 text-center">Too many wrong attempts</p>
      <p className="text-xs text-slate-500 text-center">PIN entry is blocked for</p>
      <p className="text-2xl font-bold tabular-nums text-red-600">{formatRemaining(remaining)}</p>
    </div>
  );
}
