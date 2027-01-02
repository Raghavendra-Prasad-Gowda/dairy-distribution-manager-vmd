import PinModal from '../../../components/PinModal';
import EditPaymentModal from './EditPaymentModal';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import { Trash2 } from 'lucide-react';

export default function PaymentDialogs({ dairyPaymentEditing, isAccountant, today, deletePayment, deleting }) {
  const { pinModal, setPendingAction, onPinSuccess, editPayment, setEditPayment, editForm, setEditForm, updatePayment, editSaving, deleteId, setDeleteId } = dairyPaymentEditing;
  return (
    <>
    {/* ── PIN modal ────────────────────────────────────────── */}
    <PinModal
      isOpen={pinModal.isOpen}
      onClose={() => { pinModal.close(); setPendingAction(null); }}
      onSuccess={onPinSuccess}
      title="Enter PIN to Edit Payment"
    />

    {/* ── Edit payment modal ───────────────────────────────── */}
    {<EditPaymentModal
      editPayment={editPayment}
      setEditPayment={setEditPayment}
      editForm={editForm}
      setEditForm={setEditForm}
      isAccountant={isAccountant}
      today={today}
      updatePayment={updatePayment}
      editSaving={editSaving}
    />}

    {/* ── Delete confirm modal ─────────────────────────────── */}
    <Modal
      open={!!deleteId}
      onClose={() => setDeleteId(null)}
      title="Delete Payment?"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => deletePayment(deleteId)} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete'}</Button>
        </>
      }
    >
      <div className="text-center">
        <div className="mx-auto w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <Trash2 className="text-red-600" size={24} />
        </div>
        <p className="text-sm text-slate-500">This will permanently remove the payment and recalculate the balance.</p>
      </div>
    </Modal>
    </>
  );
}
