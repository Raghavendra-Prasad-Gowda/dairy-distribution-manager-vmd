import { Lock, LockOpen } from 'lucide-react';
import Button from '../../../components/ui/Button';

// Lock/unlock an existing entry, or open a locked date for a salesman who has none.
export default function LockAction({ row, canToggleLock, canOpen, lockLoading, openLoading, handleLockToggle, setOpenConfirm }) {
  if (row.dispatchId) {
    if (!canToggleLock) return null;
    return (
      <Button
        size="sm"
        variant={row.isLocked ? 'soft-warning' : 'soft-info'}
        icon={row.isLocked ? LockOpen : Lock}
        loading={lockLoading}
        onClick={() => handleLockToggle(row.dispatchId, row.isLocked, row.salespersonName)}
      >
        {row.isLocked ? 'Unlock' : 'Lock'}
      </Button>
    );
  }
  if (!canOpen) return null;
  return (
    <Button
      size="sm"
      variant="soft-warning"
      icon={LockOpen}
      loading={openLoading}
      onClick={() => setOpenConfirm({ salespersonId: row.salespersonId, name: row.salespersonName })}
    >
      Open for Entry
    </Button>
  );
}
