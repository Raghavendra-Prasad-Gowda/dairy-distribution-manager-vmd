import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useDairyPaymentEditing({ today, isAccountant, fetchAll }) {
  // PIN modal state — single gate for both edit and delete
  const pinModal = useDisclosure();
  const [pendingAction, setPendingAction] = useState(null); // { type: 'edit'|'delete', payment }

  // Edit modal state
  const [editPayment, setEditPayment]   = useState(null);
  const [editForm, setEditForm]         = useState({});

  // Delete confirm state
  const [deleteId, setDeleteId]         = useState(null);

  const startAction = ({ type, payment: p }) => {
    if (type === 'edit') {
      setEditPayment(p);
      setEditForm({
        amount:      String(p.amount ?? ''),
        paymentDate: p.paymentDate?.slice(0, 10) ?? today,
        paymentMode: p.paymentMode ?? 'Cash',
        reference:   p.reference ?? '',
      });
    } else if (type === 'delete') {
      setDeleteId(p.id);
    }
  };

  // Admins confirm with the edit PIN; the accountant is limited by the lock instead, so is never asked.
  const requestAction = (action) => {
    if (isAccountant) return startAction(action);
    setPendingAction(action);
    pinModal.open();
  };
  const openEdit = (p) => requestAction({ type: 'edit', payment: p });
  const openDelete = (p) => requestAction({ type: 'delete', payment: p });

  const onPinSuccess = () => {
    // PinModal deliberately never closes itself on success (see its own
    // comment) — the caller owns that. Forgetting this call left the PIN
    // dialog sitting on top of the Edit Payment form after a correct PIN.
    pinModal.close();
    if (!pendingAction) return;
    startAction(pendingAction);
    setPendingAction(null);
  };

  const { mutate: updatePayment, loading: editSaving } = useMutation(
    () => api.put(`/dairy-payments/${editPayment.id}`, {
      ...editForm,
      amount: parseFloat(editForm.amount),
    }),
    { successMessage: 'Payment updated successfully', onSuccess: () => { setEditPayment(null); fetchAll(); } }
  );

  return {
    pinModal,
    setPendingAction,
    editPayment,
    setEditPayment,
    editForm,
    setEditForm,
    deleteId,
    setDeleteId,
    openEdit,
    openDelete,
    onPinSuccess,
    updatePayment,
    editSaving,
  };
}
