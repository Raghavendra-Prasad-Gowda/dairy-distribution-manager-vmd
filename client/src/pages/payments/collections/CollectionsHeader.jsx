import { Users } from 'lucide-react';
import { AccountantAllButtons } from '../../../components/AccountantAccessBar';
import PageHeader from '../../../components/PageHeader';

export default function CollectionsHeader({
  isFullAdmin,
  selectedSpId,
  bar,
  mobileDetail,
  pendingCount,
}) {
  return (
    <PageHeader className="flex-wrap" icon={Users} title="Collections" subtitle="Record cash / UPI collected from salespeople">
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
    </PageHeader>
  );
}
