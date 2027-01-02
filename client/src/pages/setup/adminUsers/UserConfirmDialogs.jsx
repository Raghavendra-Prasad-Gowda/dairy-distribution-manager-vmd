import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import { Trash2, AlertTriangle } from 'lucide-react';
import ConfirmationModal from '../../../components/ConfirmationModal';

// The dialogs stay mounted while closed (user = null) so they can animate out.
function ToggleActiveDialog({ user, onClose, onConfirm }) {
  const disabling = user?.isActive;
  return (
    <ConfirmationModal
      isOpen={!!user}
      onClose={onClose}
      onConfirm={() => onConfirm(user)}
      title={disabling ? 'Disable Admin User' : 'Enable Admin User'}
      message={
        disabling
          ? `Disable "${user?.username}"? They will lose login access immediately. Their account and data stay safe and can be re-enabled anytime.`
          : `Enable "${user?.username}"? They will regain login access immediately.`
      }
      confirmText={disabling ? 'Disable' : 'Enable'}
      tone={disabling ? 'warning' : 'success'}
    />
  );
}

function RequireMfaDialog({ user, onClose, onConfirm }) {
  const lifting = user?.mfaRequired;
  return (
    <ConfirmationModal
      isOpen={!!user}
      onClose={onClose}
      onConfirm={() => onConfirm(user)}
      title={lifting ? 'Stop Requiring MFA' : 'Require MFA'}
      message={
        lifting
          ? `Stop requiring MFA for "${user?.username}"? Any MFA enrollment on their account will also be cleared — they'll log in with just their password again.`
          : `Require MFA for "${user?.username}"? They'll be asked to set up an authenticator app the next time they log in, before they can access anything.`
      }
      confirmText={lifting ? 'Stop Requiring' : 'Require MFA'}
      tone={lifting ? 'warning' : 'success'}
    />
  );
}

export default function UserConfirmDialogs({
  deleteTarget,
  setDeleteTarget,
  handleDelete,
  deleting,
  confirmToggle,
  setConfirmToggle,
  handleToggleActive,
  confirmMfaRequire,
  setConfirmMfaRequire,
  handleSetMfaRequired,
}) {
  return (
    <>
    {/* ── Delete confirm ────────────────────────────────────────────────────── */}
    <Modal
      open={!!deleteTarget}
      onClose={() => setDeleteTarget(null)}
      title="Delete admin user?"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? <TumblerSpinner size={14} /> : <Trash2 size={14} />}
            Delete
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-slate-600">
          Delete <span className="font-semibold text-slate-800">{deleteTarget?.username}</span>?
          This action cannot be undone.
        </p>
      </div>
    </Modal>

    <ToggleActiveDialog user={confirmToggle} onClose={() => setConfirmToggle(null)} onConfirm={handleToggleActive} />
    <RequireMfaDialog user={confirmMfaRequire} onClose={() => setConfirmMfaRequire(null)} onConfirm={handleSetMfaRequired} />
    </>
  );
}
