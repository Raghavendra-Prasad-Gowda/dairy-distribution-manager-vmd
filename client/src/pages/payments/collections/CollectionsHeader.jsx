import { Users } from 'lucide-react';
import { AccountantAllButtons } from '../../../components/AccountantAccessBar';

export default function CollectionsHeader({
  isFullAdmin,
  selectedSpId,
  bar,
  mobileDetail,
  pendingCount,
}) {
  return (
    <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
      <div className="flex items-center gap-2.5">
        <Users size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Collections</h1>
          <p className="text-emerald-300 text-xs">Record cash / UPI collected from salespeople</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {isFullAdmin && selectedSpId && (
          <AccountantAllButtons {...bar} className={mobileDetail ? 'hidden md:flex' : 'flex'} />
        )}
        {pendingCount > 0 && (
          <span className="text-xs font-semibold text-red-300 bg-red-900/50 px-2.5 py-1 rounded-full whitespace-nowrap">
            {pendingCount} pending
          </span>
        )}
      </div>
    </div>
  );
}
