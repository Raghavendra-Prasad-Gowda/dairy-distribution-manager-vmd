import { Wallet, Eraser } from 'lucide-react';
import Button from '../../../components/ui/Button';

// Kept off the dark header band; the soft pill buttons read poorly against emerald-800, and this matches the
// light toolbar convention used for bulk actions elsewhere (e.g. Bulk Update Prices on the salesman pricing
// page). Bulk Top-up is admin-accessible; Reset Ledger stays superadmin-only.
export default function CollectionsToolbar({ mobileDetail, canTopUp, canReset, onTopUp, onReset }) {
  return (
    <div className={`${mobileDetail ? 'hidden md:flex' : 'flex'} items-center justify-end gap-2 px-4 md:px-6 py-2.5 bg-white border-b border-slate-200 flex-shrink-0 flex-wrap`}>
      {canTopUp && (
        <Button variant="soft-warning" size="sm" icon={Wallet} onClick={onTopUp}>
          Bulk Top-up
        </Button>
      )}
      {canReset && (
        <Button variant="soft-danger" size="sm" icon={Eraser} onClick={onReset}>
          Reset Ledger
        </Button>
      )}
    </div>
  );
}
