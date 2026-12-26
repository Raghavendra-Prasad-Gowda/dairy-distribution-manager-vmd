import { Lock, LockOpen } from 'lucide-react';
import Button from './ui/Button';

/** Admin/superadmin control that locks or unlocks one date of payments for the accountant. */
export default function AccountantAccessBar({ date, onDateChange, today, loaded, locked, saving, onToggle, onToggleAll, savingAll }) {
  return (
    <div className={`flex items-center justify-between gap-3 flex-wrap border-b px-4 py-2.5 ${locked ? 'bg-amber-200 border-amber-400' : 'bg-emerald-50 border-emerald-200'}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <p className={`text-xs font-bold ${locked ? 'text-amber-950' : 'text-emerald-900'}`}>
          Accountant access: {!loaded ? '…' : locked ? 'Locked' : 'Unlocked · locks again at 12 AM'}
        </p>
        <input
          type="date"
          aria-label="Accountant access date"
          value={date}
          max={today}
          onChange={(e) => onDateChange(e.target.value)}
          className="px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          size="sm"
          disabled={!loaded}
          variant={locked ? 'solid-amber' : 'soft-success'}
          icon={locked ? LockOpen : Lock}
          loading={saving}
          onClick={onToggle}
        >
          {locked ? 'Unlock for accountant' : 'Lock for accountant'}
        </Button>
        {onToggleAll && (
          <>
            <Button size="sm" variant="soft-warning" icon={Lock} disabled={savingAll || !date || date > today} onClick={() => onToggleAll(true)}>
              Lock all
            </Button>
            <Button size="sm" variant="soft-success" icon={LockOpen} disabled={savingAll || !date || date > today} onClick={() => onToggleAll(false)}>
              Unlock all
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
