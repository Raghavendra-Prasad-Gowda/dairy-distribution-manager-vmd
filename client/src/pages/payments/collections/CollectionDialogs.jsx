import BulkTopUpModal from '../../../components/BulkTopUpModal';
import api from '../../../api/axios';
import ResetLedgerModal from '../../../components/ResetLedgerModal';
import PinModal from '../../../components/PinModal';
import EditCollectionModal from './EditCollectionModal';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/dateUtils';

export default function CollectionDialogs({ collectionSidebar, collectionDeleting, collectionEditing, topUpModal, notify, fetchDetail, resetModal, today }) {
  const { salespeople, refreshAllBalances, selectedSpId } = collectionSidebar;
  const { deleteConfirm, setDeleteConfirm, confirmDelete, deleting } = collectionDeleting;
  const { pinModal, setPendingAction, onPinSuccess, editPayment, setEditPayment, editForm, setEditForm, updateCollection, editSaving } = collectionEditing;
  return (
    <>
    {/* ── Bulk top-up modal ────────────────────────────────── */}
    <BulkTopUpModal
      open={topUpModal.isOpen}
      onClose={topUpModal.close}
      entities={salespeople}
      notify={notify}
      onSaved={async (payload) => {
        const res = await api.post('/salesperson-payments/bulk-topup', payload);
        await refreshAllBalances();
        if (selectedSpId) await fetchDetail();
        return res.data.data;
      }}
    />

    {/* ── Reset ledger modal ───────────────────────────────── */}
    <ResetLedgerModal
      open={resetModal.isOpen}
      onClose={resetModal.close}
      salespeople={salespeople}
      notify={notify}
      onConfirm={async (salespersonIds) => {
        const res = await api.post('/salespeople/reset-ledger', { salespersonIds });
        await refreshAllBalances();
        if (selectedSpId) await fetchDetail();
        return res.data.data;
      }}
    />

    {/* ── PIN modal ────────────────────────────────────────── */}
    <PinModal
      isOpen={pinModal.isOpen}
      onClose={() => { pinModal.close(); setPendingAction(null); }}
      onSuccess={onPinSuccess}
      title="Enter PIN to Edit Collection"
    />

    {/* ── Edit payment modal ─────────────────────────────── */}
    <EditCollectionModal
      editPayment={editPayment}
      setEditPayment={setEditPayment}
      editForm={editForm}
      setEditForm={setEditForm}
      today={today}
      updateCollection={updateCollection}
      editSaving={editSaving}
    />

    {/* Delete collection confirmation */}
    <Modal
      open={!!deleteConfirm}
      onClose={() => setDeleteConfirm(null)}
      title="Delete collection record?"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => confirmDelete(deleteConfirm?.id)} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</Button>
        </>
      }
    >
      {deleteConfirm && (
        <p className="text-sm text-slate-500">
          This will permanently delete the{' '}
          <span className="font-semibold text-slate-700">{formatCurrency(deleteConfirm.amount)}</span>{' '}
          {deleteConfirm.mode ? `via ${deleteConfirm.mode}` : ''} collection record and recalculate the balance.
        </p>
      )}
    </Modal>
    </>
  );
}
