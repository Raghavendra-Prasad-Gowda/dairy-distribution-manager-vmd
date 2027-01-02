import BrandedLoader from '../../../components/ui/BrandedLoader';
import ConfirmationModal from '../../../components/ConfirmationModal';
import { LockOpen, Lock, FlagTriangleRight, RotateCcw } from 'lucide-react';

export default function SheetDialogs({ openForEntry, dayFinalizing, lockToggle }) {
  const { openConfirm, setOpenConfirm, confirmOpenForEntry } = openForEntry;
  const { finalizeLoading, unfinalizeLoading, finalizeConfirm, setFinalizeConfirm, confirmFinalizeDay, unfinalizeConfirm, setUnfinalizeConfirm, confirmUnfinalizeDay } = dayFinalizing;
  const { lockConfirm, setLockConfirm, confirmLockToggle } = lockToggle;
  return (
    <>
    <BrandedLoader overlay open={finalizeLoading}   tone="transparent" size="sm" label="Finalizing day…"        hideBrand />
    <BrandedLoader overlay open={unfinalizeLoading} tone="transparent" size="sm" label="Reversing finalization…" hideBrand />

    {/* Lock / Unlock confirmation modal */}
    <ConfirmationModal
      isOpen={!!lockConfirm}
      onClose={() => setLockConfirm(null)}
      onConfirm={confirmLockToggle}
      title={lockConfirm?.isLocked ? 'Unlock entry?' : 'Lock entry?'}
      message={
        lockConfirm
          ? lockConfirm.isLocked
            ? `${lockConfirm.name}'s dispatch will be unlocked so they can edit it again.`
            : `${lockConfirm.name}'s dispatch will be locked and they won't be able to make changes.`
          : ''
      }
      confirmText={lockConfirm?.isLocked ? 'Yes, Unlock' : 'Yes, Lock'}
      cancelText="Cancel"
      tone={lockConfirm?.isLocked ? 'warning' : 'danger'}
      icon={lockConfirm?.isLocked ? LockOpen : Lock}
    />

    {/* Open-for-entry confirmation modal */}
    <ConfirmationModal
      isOpen={!!openConfirm}
      onClose={() => setOpenConfirm(null)}
      onConfirm={confirmOpenForEntry}
      title="Open this date for entry?"
      message={
        openConfirm
          ? `${openConfirm.name} never entered anything for this date. Opening it lets them fill it in from their Stock Entry page.`
          : ''
      }
      confirmText="Yes, Open"
      cancelText="Cancel"
      tone="warning"
      icon={LockOpen}
    />

    {/* Finalize-day confirmation modal */}
    <ConfirmationModal
      isOpen={finalizeConfirm}
      onClose={() => setFinalizeConfirm(false)}
      onConfirm={confirmFinalizeDay}
      title="Finalize today?"
      message="Any salesperson still unlocked today will be automatically locked. After this, only an admin can make further changes today."
      confirmText="Yes, Finalize"
      cancelText="Cancel"
      tone="danger"
      icon={FlagTriangleRight}
    />

    {/* Undo finalization confirmation modal (admin only) */}
    <ConfirmationModal
      isOpen={unfinalizeConfirm}
      onClose={() => setUnfinalizeConfirm(false)}
      onConfirm={confirmUnfinalizeDay}
      title="Undo finalization?"
      message="This will restore the dispatcher's ability to lock and unlock entries for today. Existing dispatch entries are not changed."
      confirmText="Yes, Undo"
      cancelText="Cancel"
      tone="warning"
      icon={RotateCcw}
    />
    </>
  );
}
