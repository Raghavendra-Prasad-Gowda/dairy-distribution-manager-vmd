import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import { Trash2, AlertTriangle } from 'lucide-react';
import ConfirmationModal from '../../../components/ConfirmationModal';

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

    {/* ── Enable / Disable confirmation ─────────────────────────────────────── */}
    <ConfirmationModal
      isOpen={!!confirmToggle}
      onClose={() => setConfirmToggle(null)}
      onConfirm={() => handleToggleActive(confirmToggle)}
      title={confirmToggle?.isActive ? 'Disable Admin User' : 'Enable Admin User'}
      message={
        confirmToggle?.isActive
          ? `Disable "${confirmToggle?.username}"? They will lose login access immediately. Their account and data stay safe and can be re-enabled anytime.`
          : `Enable "${confirmToggle?.username}"? They will regain login access immediately.`
      }
      confirmText={confirmToggle?.isActive ? 'Disable' : 'Enable'}
      tone={confirmToggle?.isActive ? 'warning' : 'success'}
    />

    {/* ── Require/lift MFA confirmation ─────────────────────────────────────── */}
    <ConfirmationModal
      isOpen={!!confirmMfaRequire}
      onClose={() => setConfirmMfaRequire(null)}
      onConfirm={() => handleSetMfaRequired(confirmMfaRequire)}
      title={confirmMfaRequire?.mfaRequired ? 'Stop Requiring MFA' : 'Require MFA'}
      message={
        confirmMfaRequire?.mfaRequired
          ? `Stop requiring MFA for "${confirmMfaRequire?.username}"? Any MFA enrollment on their account will also be cleared — they'll log in with just their password again.`
          : `Require MFA for "${confirmMfaRequire?.username}"? They'll be asked to set up an authenticator app the next time they log in, before they can access anything.`
      }
      confirmText={confirmMfaRequire?.mfaRequired ? 'Stop Requiring' : 'Require MFA'}
      tone={confirmMfaRequire?.mfaRequired ? 'warning' : 'success'}
    />
    </>
  );
}
