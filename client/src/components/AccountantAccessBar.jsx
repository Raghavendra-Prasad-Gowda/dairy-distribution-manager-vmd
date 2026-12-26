import { Lock, LockOpen } from 'lucide-react';
import Button from './ui/Button';

/**
 * Admin/superadmin control for whether the accountant can edit one date. `onDateChange` adds a date picker (pages
 * with their own date leave it out); `onToggleAll` adds the every-salesperson buttons. On a phone, `mobileView`
 * shows only the everyone buttons ('list') or only the selected person's controls ('detail').
 */
export default function AccountantAccessBar({
  date, onDateChange, today, loaded, locked, note, saving, onToggle, onToggleAll, savingAll, mobileView,
}) {
  const StateIcon = locked ? Lock : LockOpen;
  const personOnly = mobileView === 'list' ? 'hidden md:flex' : 'flex';
  const everyoneOnly = mobileView === 'detail' ? 'hidden md:flex' : 'flex';
  const everyoneDisabled = savingAll || !date || date > today;

  return (
    <div className="px-4 pt-3 pb-1 flex-shrink-0">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm px-4 py-3 flex items-center gap-x-4 gap-y-2.5 flex-wrap">
        <div className="flex items-center justify-between gap-3 w-full sm:w-auto">
          <p className="text-xs font-bold text-slate-800">
            Accountant editing{mobileView === 'list' && <span className="md:hidden"> · everyone</span>}
          </p>
          {onDateChange && (
            <input
              type="date"
              aria-label="Accountant editing date"
              value={date}
              max={today}
              onChange={(e) => onDateChange(e.target.value)}
              className="px-2 py-1 border border-slate-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          )}
        </div>

        <div className={`${personOnly} items-center gap-3 flex-wrap w-full sm:w-auto`}>
          <span
            role="status"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
              loaded && !locked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {loaded && <StateIcon size={13} />}
            {!loaded ? '…' : locked ? 'Not allowed' : 'Allowed until 12 AM tonight'}
            {loaded && note}
          </span>
          <Button
            size="sm"
            disabled={!loaded}
            variant={locked ? 'primary' : 'secondary'}
            icon={locked ? LockOpen : Lock}
            loading={saving}
            onClick={onToggle}
            className="w-full sm:w-auto"
          >
            {locked ? 'Allow editing' : 'Stop editing'}
          </Button>
        </div>

        {onToggleAll && (
          <div className={`${everyoneOnly} items-center gap-2 w-full sm:w-auto sm:ml-auto`}>
            <Button size="sm" variant="secondary" icon={LockOpen} disabled={everyoneDisabled} onClick={() => onToggleAll(false)} className="flex-1 sm:flex-none">
              Allow for all
            </Button>
            <Button size="sm" variant="secondary" icon={Lock} disabled={everyoneDisabled} onClick={() => onToggleAll(true)} className="flex-1 sm:flex-none">
              Stop for all
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
