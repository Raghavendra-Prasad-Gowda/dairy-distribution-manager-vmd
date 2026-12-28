import { Lock, LockOpen } from 'lucide-react';
import Button from './ui/Button';

/**
 * Admin/superadmin control for whether the accountant can edit one date. `onDateChange` adds a date picker (pages
 * with their own date leave it out). On a phone, `mobileView` 'list' leaves only the date (for the buttons in
 * AccountantAllButtons) and 'detail' adds the selected person's controls.
 */
export default function AccountantAccessBar({
  date, onDateChange, today, loaded, locked, note, saving, onToggle, mobileView,
}) {
  const StateIcon = locked ? Lock : LockOpen;
  const personOnly = mobileView === 'list' ? 'hidden md:flex' : 'flex';

  return (
    <div className="px-4 pt-3 pb-1 flex-shrink-0">
      <div className="rounded-xl border border-amber-200 bg-amber-50 shadow-sm px-4 py-3 flex items-center gap-x-4 gap-y-2.5 flex-wrap">
        <div className="flex items-center justify-between gap-3 w-full sm:w-auto">
          <p className="text-xs font-bold text-amber-900">
            Accountant entries{mobileView === 'list' && <span className="md:hidden"> · everyone</span>}
          </p>
          {onDateChange && (
            <input
              type="date"
              aria-label="Accountant entries date"
              value={date}
              max={today}
              onChange={(e) => onDateChange(e.target.value)}
              className="px-2 py-1 border border-amber-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          )}
        </div>

        <div className={`${personOnly} items-center gap-3 flex-wrap w-full sm:w-auto`}>
          <span
            role="status"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
              !loaded ? 'bg-amber-100 text-amber-900' : locked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {loaded && <StateIcon size={13} />}
            {!loaded ? '…' : locked ? 'Locked' : 'Open until 12 AM tonight'}
            {loaded && note}
          </span>
          <Button
            size="sm"
            disabled={!loaded}
            variant="solid-amber"
            icon={locked ? LockOpen : Lock}
            loading={saving}
            onClick={onToggle}
            className="w-full sm:w-auto"
          >
            {locked ? 'Unlock entries' : 'Lock entries'}
          </Button>
        </div>

      </div>
    </div>
  );
}

/** "Unlock all entries" / "Lock all entries" for the date picked in the bar. Sits in the page's dark header. */
export function AccountantAllButtons({ date, today, onToggleAll, savingAll, className }) {
  const disabled = savingAll || !date || date > today;
  return (
    <div className={`items-center gap-2 ${className}`}>
      <Button size="sm" variant="success" icon={LockOpen} disabled={disabled} onClick={() => onToggleAll(false)}>
        Unlock all entries
      </Button>
      <Button size="sm" variant="danger" icon={Lock} disabled={disabled} onClick={() => onToggleAll(true)}>
        Lock all entries
      </Button>
    </div>
  );
}
