import AccountantAccessBar from '../../../components/AccountantAccessBar';
import ConfirmationModal from '../../../components/ConfirmationModal';
import { Lock } from 'lucide-react';

export default function LockControls({ stockLock, emptyRoutes }) {
  const {
    showAccessBanner,
    lockLoaded,
    locked,
    submitted,
    lockSaving,
    toggleLock,
    confirmSubmit,
    setConfirmSubmit,
    handleSubmit,
    isFuture,
  } = stockLock;
  return (
    <>
    {/* ── Accountant access (admin/superadmin) ── */}
    {showAccessBanner && (
      <AccountantAccessBar
        loaded={lockLoaded}
        locked={locked}
        note={submitted ? ' · submitted' : null}
        saving={lockSaving}
        onToggle={toggleLock}
      />
    )}

    <ConfirmationModal
      isOpen={confirmSubmit}
      onClose={() => setConfirmSubmit(false)}
      onConfirm={handleSubmit}
      title="Finalise and submit?"
      message={`${emptyRoutes.length ? `No stock entered for ${emptyRoutes.join(', ')}. Submit anyway? ` : ''}This locks all routes of this brand for this date${isFuture ? '' : ", and editing this brand's payments of this date"}. Only an admin can unlock it.`}
      confirmText="Yes, Submit"
      tone="warning"
      icon={Lock}
    />
    </>
  );
}
